import 'server-only';
import { Fields, PanelError } from '@/lib/fields';
import { percentLabel, rupees, toBasisPoints } from '@/lib/money';
import { todayIn } from '@/lib/dates';
import { must, record, type Actor } from './actor';
import { newId, now, one, query, tx } from './db';
import { filesOf, type AttachedFile } from './files';

export interface Partner {
  id: string;
  name: string;
  full_name: string;
  share_bp: number;
  capital_paise: number;
  sort: number;
  active: number;
}

export function listPartners(): Promise<Partner[]> {
  return query<Partner>('SELECT id, name, full_name, share_bp, capital_paise, sort, active FROM wf_partners ORDER BY sort, name');
}

function slug(name: string): string {
  return name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20) || newId('p').slice(0, 20);
}

export async function createPartner(actor: Actor, input: Fields): Promise<string> {
  must(actor, 'shares');
  const name = input.text('name', { label: 'Short name', required: true, max: 80 });
  const full = input.text('full_name', { label: 'Full name', max: 160 });
  const capital = input.money('capital', { label: 'Agreed capital' });
  input.done();
  const partners = await listPartners();
  let id = slug(name!);
  for (let n = 2; partners.some((p) => p.id === id); n++) id = `${slug(name!)}-${n}`;
  await tx(async (db) => {
    await db.exec(
      'INSERT INTO wf_partners (id, name, full_name, share_bp, capital_paise, sort, created_at, updated_at) VALUES (?, ?, ?, 0, ?, ?, ?, ?)',
      [id, name!, full ?? name!, capital ?? 0, partners.length + 1, now(), now()],
    );
    await record(db, actor, { kind: 'added', target_type: 'partner', target_id: id, summary: `Added ${name} as a partner with no profit share yet` });
  });
  return id;
}

/**
 * Changes every profit share together, because they only make sense as a set.
 * They must add up to exactly 100%.
 */
export async function setShares(actor: Actor, shares: Record<string, unknown>, capital: Record<string, number | null> = {}): Promise<void> {
  must(actor, 'shares');
  const partners = await listPartners();
  const next = new Map<string, number>();
  const errors: Record<string, string> = {};
  for (const p of partners) {
    if (shares[p.id] === undefined) {
      next.set(p.id, p.share_bp);
      continue;
    }
    const bp = toBasisPoints(shares[p.id] as string);
    if (bp === null) errors[`share_${p.id}`] = `${p.name}: a percentage from 0 to 100`;
    else next.set(p.id, bp);
  }
  if (Object.keys(errors).length) throw new PanelError(Object.values(errors)[0], 400, errors);
  const total = [...next.values()].reduce((a, b) => a + b, 0);
  if (partners.length && total !== 10_000) throw new PanelError(`The shares add up to ${percentLabel(total)}. They must add up to 100%`, 400, { shares: 'Must add up to 100%' });

  const moved = partners.filter((p) => next.get(p.id) !== p.share_bp);
  const funds = partners.filter((p) => capital[p.id] !== undefined && (capital[p.id] ?? 0) !== p.capital_paise);
  if (!moved.length && !funds.length) return;
  await tx(async (db) => {
    for (const p of new Set([...moved, ...funds])) {
      await db.exec('UPDATE wf_partners SET share_bp = ?, capital_paise = ?, updated_at = ? WHERE id = ?', [
        next.get(p.id)!, capital[p.id] ?? p.capital_paise, now(), p.id,
      ]);
    }
    if (moved.length) {
      await record(db, actor, {
        kind: 'shares', target_type: 'partner', target_id: 'all',
        summary: `Changed profit shares: ${moved.map((p) => `${p.name} ${percentLabel(p.share_bp)} to ${percentLabel(next.get(p.id)!)}`).join(', ')}`,
      });
    }
    if (funds.length) {
      await record(db, actor, {
        kind: 'shares', target_type: 'partner', target_id: 'all',
        summary: `Changed agreed capital: ${funds.map((p) => `${p.name} ${rupees(p.capital_paise)} to ${rupees(capital[p.id] ?? 0)}`).join(', ')}`,
      });
    }
  });
}

export type Vote = 'yes' | 'no';

export interface Decision {
  id: string;
  title: string;
  detail: string | null;
  needs_bp: number;
  asked_on: string;
  created_by: string;
  votes: { partner_id: string; vote: Vote; how: string | null; at: string }[];
  files: AttachedFile[];
}

export async function listDecisions(): Promise<Decision[]> {
  const rows = await query<Omit<Decision, 'votes' | 'files'>>(
    'SELECT id, title, detail, needs_bp, asked_on, created_by FROM wf_decisions WHERE deleted_at IS NULL ORDER BY asked_on DESC, created_at DESC LIMIT 200',
  );
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [votes, files] = await Promise.all([
    query<{ decision_id: string; partner_id: string; vote: Vote; how: string | null; at: string }>(
      `SELECT decision_id, partner_id, vote, how, at FROM wf_votes WHERE decision_id IN (${ids.map(() => '?').join(', ')})`,
      ids,
    ),
    filesOf('decision', ids),
  ]);
  return rows.map((r) => ({ ...r, votes: votes.filter((v) => v.decision_id === r.id), files: files.get(r.id) ?? [] }));
}

export async function createDecision(actor: Actor, input: Fields): Promise<string> {
  const title = input.text('title', { label: 'What to decide', required: true });
  const detail = input.text('detail', { label: 'Details', max: 5000 });
  const big = input.flag('big');
  input.done();
  const id = newId('dec');
  await tx(async (db) => {
    await db.exec('INSERT INTO wf_decisions (id, title, detail, needs_bp, asked_on, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [
      id, title!, detail ?? null, big ? 7500 : 5001, todayIn(), actor.name, now(),
    ]);
    await record(db, actor, { kind: 'added', target_type: 'decision', target_id: id, summary: `Asked the partners: ${title}` });
  });
  return id;
}

/**
 * Records a partner's answer. Partners answer for themselves; the owner, or
 * Claude on the owner's word, can note an answer given elsewhere (for example
 * on WhatsApp), and then has to say how it was given.
 */
export async function castVote(actor: Actor, decisionId: string, input: Fields): Promise<void> {
  const who = input.text('partner_id', { label: 'Partner' }) ?? actor.partner_id;
  const vote = input.choice('vote', ['yes', 'no'] as const, { label: 'Answer', required: true });
  const how = input.text('how', { label: 'How it was given', max: 160 });
  if (!who) input.fail('partner_id', 'Choose the partner');
  input.done();
  if (actor.role === 'partner' && who !== actor.partner_id) throw new PanelError('You can only answer for yourself', 403);
  if (who !== actor.partner_id && !how) throw new PanelError('Say how the answer was given, for example "WhatsApp, 28 Dec"', 400, { how: 'Say how it was given' });
  const [decision, partner] = await Promise.all([
    one<{ title: string }>('SELECT title FROM wf_decisions WHERE id = ? AND deleted_at IS NULL', [decisionId]),
    one<{ name: string }>('SELECT name FROM wf_partners WHERE id = ?', [who!]),
  ]);
  if (!decision) throw new PanelError('That question was not found', 404);
  if (!partner) throw new PanelError('That partner was not found', 404);
  await tx(async (db) => {
    await db.exec(
      `INSERT INTO wf_votes (decision_id, partner_id, vote, how, at) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE vote = VALUES(vote), how = VALUES(how), at = VALUES(at)`,
      [decisionId, who!, vote!, how ?? (who === actor.partner_id ? 'In the panel' : null), now()],
    );
    await record(db, actor, {
      kind: 'vote', result: vote, target_type: 'decision', target_id: decisionId,
      summary: `${partner.name} said ${vote} to: ${decision.title}${how ? ` (${how})` : ''}`,
    });
  });
}

export async function removeDecision(actor: Actor, id: string): Promise<void> {
  must(actor, 'remove');
  await tx(async (db) => {
    const r = await db.exec('UPDATE wf_decisions SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL', [now(), id]);
    if (!r.changed) throw new PanelError('That question was not found', 404);
    await record(db, actor, { kind: 'removed', target_type: 'decision', target_id: id, summary: 'Removed a question to the partners' });
  });
}

/** How a vote stands, by profit share. */
export function tally(d: Pick<Decision, 'votes' | 'needs_bp'>, partners: Partner[]): { yes_bp: number; no_bp: number; waiting: Partner[]; state: 'agreed' | 'refused' | 'open' } {
  let yes_bp = 0;
  let no_bp = 0;
  const waiting: Partner[] = [];
  for (const p of partners.filter((x) => x.active)) {
    const v = d.votes.find((x) => x.partner_id === p.id)?.vote;
    if (v === 'yes') yes_bp += p.share_bp;
    else if (v === 'no') no_bp += p.share_bp;
    else waiting.push(p);
  }
  const state = yes_bp >= d.needs_bp ? 'agreed' : 10_000 - no_bp < d.needs_bp ? 'refused' : 'open';
  return { yes_bp, no_bp, waiting, state };
}
