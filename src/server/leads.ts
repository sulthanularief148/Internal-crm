import 'server-only';
import { Fields, PanelError } from '@/lib/fields';
import { addDays, dayLabel, isDay, timeLabel, todayIn } from '@/lib/dates';
import { phoneTail, siteName } from '@/lib/lookup';
import {
  CONTACT_RULES, OPEN_STAGES, RESULT_LABEL, RULE_LABEL, STAGES, TOUCH_KINDS, TOUCH_LABEL, TOUCH_RESULTS,
  type ContactRule, type Stage, type StageCount, type TouchKind, type TouchResult,
} from '@/lib/sales';
import { changed, listWords, must, record, type Actor } from './actor';
import { assignments, exec, like, newId, now, one, query, tx, type Param } from './db';
import { digitsOf, matching } from './matching';

export interface Lead {
  id: string;
  company: string;
  contact_name: string | null;
  segment: string | null;
  city: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  noticed: string | null;
  offer: string | null;
  fit: number | null;
  stage: Stage;
  stage_at: string;
  owner: string | null;
  next_step: string | null;
  next_date: string | null;
  next_time: string | null;
  first_sent: string | null;
  last_touch: string | null;
  notes: string | null;
  contact_rule: ContactRule;
  rule_note: string | null;
  enquiry_id: number | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

const COLUMNS = `id, company, contact_name, segment, city, website, email, phone, noticed, offer, fit, stage, stage_at, owner,
  next_step, next_date, next_time, first_sent, last_touch, notes, contact_rule, rule_note, enquiry_id, created_at, updated_at, deleted_at`;

/** What a list row needs. The long texts stay in the database. */
const ROW = `id, company, contact_name, segment, city, website, email, phone, fit, stage, owner, next_step, next_date, next_time,
  last_touch, contact_rule, updated_at`;

export type LeadRow = Pick<
  Lead,
  | 'id' | 'company' | 'contact_name' | 'segment' | 'city' | 'website' | 'email' | 'phone' | 'fit' | 'stage' | 'owner'
  | 'next_step' | 'next_date' | 'next_time' | 'last_touch' | 'contact_rule' | 'updated_at'
>;

export interface LeadFilter {
  q?: string;
  stage?: string;
  segment?: string;
  owner?: string;
  due?: string;
  limit?: number;
  offset?: number;
}

const OPEN = `stage IN (${OPEN_STAGES.map((s) => `'${s}'`).join(', ')})`;

/** The open proposal, the booked call, those who wrote to us, others who know us, and strangers last. */
const CLOSENESS = `CASE WHEN stage = 'Proposal sent' THEN 1 WHEN stage = 'Call booked' THEN 2 WHEN stage = 'Replied' OR enquiry_id IS NOT NULL THEN 3
  WHEN stage IN ('Contacted', 'Warm') THEN 4 ELSE 5 END`;

/**
 * The order to work in: what is due now, then each day that is coming, then those without a date.
 * Inside each, a set hour comes first, then the companies closest to us. Among equals, today comes
 * before what is late, and the best fit before the rest. The hour of a day that is over counts no more.
 */
const WORK_ORDER = `CASE WHEN next_date <= ? THEN 0 WHEN next_date > ? THEN 1 ELSE 2 END, IF(next_date > ?, next_date, NULL),
  IF(next_date >= ? AND next_time IS NOT NULL, next_time, '99'), ${CLOSENESS}, next_date = ? DESC, fit DESC, next_date, company`;
const workOrder = (): Param[] => Array<string>(5).fill(todayIn());

function where(f: LeadFilter): { sql: string; params: Param[] } {
  const parts = ['deleted_at IS NULL'];
  const params: Param[] = [];
  const stages = (f.stage ?? '').split(',').filter((s) => (STAGES as readonly string[]).includes(s));
  if (stages.length) {
    parts.push(`stage IN (${stages.map(() => '?').join(', ')})`);
    params.push(...stages);
  }
  if (f.segment) {
    parts.push('segment = ?');
    params.push(f.segment);
  }
  if (f.owner) {
    parts.push('owner = ?');
    params.push(f.owner);
  }
  const today = todayIn();
  if (f.due === 'late') {
    parts.push(`${OPEN} AND next_date < ?`);
    params.push(today);
  } else if (f.due === 'today') {
    parts.push(`${OPEN} AND next_date <= ?`);
    params.push(today);
  } else if (f.due === 'week') {
    parts.push(`${OPEN} AND next_date <= ?`);
    params.push(addDays(today, 7));
  } else if (f.due === 'none') {
    parts.push(`${OPEN} AND next_date IS NULL`);
  }
  const words = matching(f.q, ['company', 'city', 'segment', 'contact_name', 'phone', 'email', 'website', 'noticed', 'notes'], { phone: 'phone', website: 'website' });
  if (words) {
    parts.push(words.sql);
    params.push(...words.params);
  }
  return { sql: parts.join(' AND '), params };
}

export async function listLeads(f: LeadFilter = {}): Promise<{ rows: LeadRow[]; total: number }> {
  const w = where(f);
  const limit = Math.min(Math.max(1, f.limit ?? 50), 500);
  const offset = Math.max(0, f.offset ?? 0);
  const [rows, count] = await Promise.all([
    query<LeadRow>(
      `SELECT ${ROW} FROM wf_leads WHERE ${w.sql}
       ORDER BY ${OPEN} DESC, ${WORK_ORDER} LIMIT ${limit} OFFSET ${offset}`,
      [...w.params, ...workOrder()],
    ),
    query<{ n: number }>(`SELECT COUNT(*) n FROM wf_leads WHERE ${w.sql}`, w.params),
  ]);
  return { rows, total: count[0].n };
}

/** The whole pipeline in numbers: every stage in the order of the work, also the empty ones. */
export async function stageCounts(): Promise<StageCount[]> {
  const day = todayIn();
  const rows = await query<{ stage: Stage; total: number; late: string | null; today: string | null }>(
    `SELECT stage, COUNT(*) total, SUM(${OPEN} AND next_date < ?) late, SUM(${OPEN} AND next_date = ?) today
     FROM wf_leads WHERE deleted_at IS NULL GROUP BY stage`,
    [day, day],
  );
  return STAGES.map((stage) => {
    const r = rows.find((x) => x.stage === stage);
    return { stage, total: Number(r?.total ?? 0), late: Number(r?.late ?? 0), today: Number(r?.today ?? 0) };
  });
}

export async function getLead(id: string): Promise<Lead | null> {
  return one<Lead>(`SELECT ${COLUMNS} FROM wf_leads WHERE id = ?`, [id]);
}

async function needLead(id: string): Promise<Lead> {
  const lead = await getLead(id);
  if (!lead || lead.deleted_at) throw new PanelError('That company is not in the pipeline', 404);
  return lead;
}

/** The columns a person or Claude may set, read from a form or JSON. */
function readLead(f: Fields) {
  return {
    company: f.text('company', { label: 'Company', required: true }),
    contact_name: f.text('contact_name', { label: 'Contact person', max: 160 }),
    segment: f.text('segment', { label: 'Group', max: 120 }),
    city: f.text('city', { label: 'City', max: 160 }),
    website: f.text('website', { label: 'Website', max: 500 }),
    email: f.text('email', { label: 'Email' }),
    phone: f.text('phone', { label: 'Phone', max: 160 }),
    noticed: f.text('noticed', { label: 'What we noticed', max: 5000 }),
    offer: f.text('offer', { label: 'What to offer', max: 5000 }),
    fit: f.int('fit', { label: 'Fit', min: 1, max: 5 }),
    stage: f.choice('stage', STAGES, { label: 'Stage' }),
    owner: f.text('owner', { label: 'Owner', max: 80 }),
    next_step: f.text('next_step', { label: 'Next step', max: 2000 }),
    next_date: f.day('next_date', { label: 'Next date' }),
    next_time: f.time('next_time', { label: 'Time' }),
    first_sent: f.day('first_sent', { label: 'First message' }),
    last_touch: f.day('last_touch', { label: 'Last contact' }),
    notes: f.text('notes', { label: 'Notes', max: 20_000 }),
    contact_rule: f.choice('contact_rule', CONTACT_RULES, { label: 'Contact rule' }),
    rule_note: f.text('rule_note', { label: 'Reason for the rule' }),
  };
}

export interface Twin {
  id: string;
  company: string;
  same: 'name' | 'phone number' | 'email address' | 'website';
}

/** A company that is already in the pipeline with this name, phone number, email address or website. */
export async function findTwin(v: { company?: string | null; phone?: string | null; email?: string | null; website?: string | null }): Promise<Twin | null> {
  type Row = Pick<Lead, 'id' | 'company' | 'phone' | 'email' | 'website'>;
  const tailsOf = (phone?: string | null) => (phone ?? '').split(/[/,;]/).map(phoneTail).filter((t) => t !== null);
  const mailsOf = (email?: string | null) => (email ?? '').toLowerCase().split(/[\s/,;]+/).filter((m) => m.includes('@'));
  const name = (v.company ?? '').trim().toLowerCase();
  const site = siteName(v.website ?? '');

  // The database finds the likely ones, and the test beside it makes sure.
  const ways: { same: Twin['same']; sql: string; param: string; sure: (r: Row) => boolean }[] = [
    ...(name ? [{ same: 'name' as const, sql: 'company = ?', param: name, sure: (r: Row) => r.company.toLowerCase() === name }] : []),
    ...tailsOf(v.phone).map((t) => ({ same: 'phone number' as const, sql: `${digitsOf('phone')} LIKE ?`, param: like(t), sure: (r: Row) => tailsOf(r.phone).includes(t) })),
    ...mailsOf(v.email).map((m) => ({ same: 'email address' as const, sql: 'email LIKE ?', param: like(m), sure: (r: Row) => mailsOf(r.email).includes(m) })),
    ...(site ? [{ same: 'website' as const, sql: 'website LIKE ?', param: like(site), sure: (r: Row) => siteName(r.website ?? '') === site }] : []),
  ];
  if (!ways.length) return null;
  const rows = await query<Row>(
    `SELECT id, company, phone, email, website FROM wf_leads WHERE deleted_at IS NULL AND (${ways.map((w) => w.sql).join(' OR ')}) ORDER BY created_at, id LIMIT 50`,
    ways.map((w) => w.param),
  );
  for (const w of ways) {
    const hit = rows.find(w.sure);
    if (hit) return { id: hit.id, company: hit.company, same: w.same };
  }
  return null;
}

export async function createLead(actor: Actor, input: Fields, extra: { enquiry_id?: number } = {}): Promise<string> {
  const v = readLead(input);
  input.done();
  const twin = await findTwin({ company: v.company });
  if (twin) {
    const message = `${twin.company} is already in the pipeline`;
    throw new PanelError(message, 409, { company: message });
  }
  const id = newId('lead');
  const at = now();
  await tx(async (db) => {
    const row = {
      ...v,
      id,
      stage: v.stage ?? 'New',
      stage_at: at,
      contact_rule: v.contact_rule ?? 'ok',
      enquiry_id: extra.enquiry_id,
      created_at: at,
      updated_at: at,
    };
    const set = assignments(row);
    await db.exec(`INSERT INTO wf_leads SET ${set.sql}`, set.params);
    await record(db, actor, { kind: 'added', target_type: 'lead', target_id: id, summary: `Added ${v.company}` });
  });
  return id;
}

const WORDS: Record<string, string> = {
  company: 'name', contact_name: 'contact person', segment: 'group', city: 'city', website: 'website', email: 'email', phone: 'phone',
  noticed: 'what we noticed', offer: 'offer', fit: 'fit', owner: 'owner', next_step: 'next step', next_date: 'next date', next_time: 'time',
  first_sent: 'first message date', last_touch: 'last contact', notes: 'notes', contact_rule: 'contact rule', rule_note: 'rule note',
};

export async function updateLead(actor: Actor, id: string, input: Fields): Promise<void> {
  const v = readLead(input);
  if (input.has('stage') && !v.stage) input.fail('stage', 'Stage is needed');
  if (input.has('contact_rule') && !v.contact_rule) input.fail('contact_rule', 'Contact rule is needed');
  input.done();
  const before = await needLead(id);
  const diff = changed(before, v);
  if (!diff.length) return;
  await tx(async (db) => {
    const patch: Record<string, Param | undefined> = { ...v, updated_at: now() };
    const stage = diff.find((d) => d.field === 'stage');
    if (stage) patch.stage_at = now();
    const set = assignments(patch);
    await db.exec(`UPDATE wf_leads SET ${set.sql} WHERE id = ?`, [...set.params, id]);
    if (stage) await recordStage(db, actor, id, before.stage, v.stage!);
    const rest = diff.filter((d) => d.field !== 'stage');
    if (rest.length) {
      const rule = rest.length === 1 && rest[0].field === 'contact_rule';
      await record(db, actor, {
        kind: 'edited',
        target_type: 'lead',
        target_id: id,
        summary: rule ? `Contact rule: ${RULE_LABEL[v.contact_rule!]}` : `Changed the ${listWords(rest.map((d) => WORDS[d.field] ?? d.field))}`,
        detail: rest,
      });
    }
  });
}

function recordStage(db: Parameters<typeof record>[0], actor: Actor, id: string, from: string, to: string, on_date?: string) {
  return record(db, actor, { kind: 'stage', result: to, target_type: 'lead', target_id: id, summary: `Moved from ${from} to ${to}`, detail: { from, to }, on_date });
}

/** The stage a contact leads to when nobody says otherwise. */
export function stageAfter(stage: Stage, kind: TouchKind, result: TouchResult | null): Stage {
  if (kind === 'note') return stage;
  const at = OPEN_STAGES.indexOf(stage);
  if (at < 0) return stage;
  const replied = result === 'talked' || result === 'replied' || kind === 'meeting';
  if (replied && at < OPEN_STAGES.indexOf('Replied')) return 'Replied';
  if (at < OPEN_STAGES.indexOf('Contacted')) return 'Contacted';
  return stage;
}

/**
 * Logs a call, message or meeting, and sets what happens next in one go:
 * "Farah replied, call tomorrow at 11" is a single save.
 */
export async function logTouch(actor: Actor, id: string, input: Fields): Promise<void> {
  const kind = input.choice('kind', TOUCH_KINDS, { label: 'What happened', required: true });
  const result = input.choice('result', TOUCH_RESULTS, { label: 'Result' });
  const note = input.text('note', { label: 'Note', max: 5000 });
  const day = input.day('on_date', { label: 'Day' });
  const stage = input.choice('stage', STAGES, { label: 'Stage' });
  const next_step = input.text('next_step', { label: 'Next step', max: 2000 });
  const next_date = input.day('next_date', { label: 'Next date' });
  const next_time = input.time('next_time', { label: 'Time' });
  if (kind === 'note' && !note) input.fail('note', 'Write the note');
  input.done();

  const before = await needLead(id);
  const on = day ?? todayIn();
  const contact = kind !== 'note';
  const to = stage ?? stageAfter(before.stage, kind!, result ?? null);

  await tx(async (db) => {
    const patch: Record<string, Param | undefined> = { next_step, next_date, next_time, updated_at: now() };
    // A new date without a time clears the old time, so nobody calls at the wrong hour.
    if (next_date !== undefined && next_time === undefined) patch.next_time = null;
    if (contact && (!before.last_touch || on > before.last_touch)) patch.last_touch = on;
    if ((kind === 'email' || kind === 'whatsapp') && !before.first_sent) patch.first_sent = on;
    if (to !== before.stage) {
      patch.stage = to;
      patch.stage_at = now();
    }
    const set = assignments(patch);
    await db.exec(`UPDATE wf_leads SET ${set.sql} WHERE id = ?`, [...set.params, id]);
    const title = kind === 'note' ? 'Note' : `${TOUCH_LABEL[kind!]}${result ? `: ${RESULT_LABEL[result].toLowerCase()}` : ''}`;
    const next = next_date ? ` Next: ${next_step ? `${next_step}, ` : ''}${dayLabel(next_date)}${next_time ? ` at ${timeLabel(next_time)}` : ''}.` : '';
    await record(db, actor, {
      kind: kind!,
      result: result ?? null,
      target_type: 'lead',
      target_id: id,
      summary: `${title}${next ? `.${next}` : ''}`,
      detail: note ? { note } : null,
      on_date: on,
    });
    if (to !== before.stage) await recordStage(db, actor, id, before.stage, to, on);
  });
}

export async function removeLead(actor: Actor, id: string): Promise<void> {
  must(actor, 'remove');
  const lead = await needLead(id);
  await tx(async (db) => {
    await db.exec('UPDATE wf_leads SET deleted_at = ?, updated_at = ? WHERE id = ?', [now(), now(), id]);
    await record(db, actor, { kind: 'removed', target_type: 'lead', target_id: id, summary: `Removed ${lead.company}` });
  });
}

export async function restoreLead(actor: Actor, id: string): Promise<void> {
  must(actor, 'remove');
  const lead = await getLead(id);
  if (!lead) throw new PanelError('That company was not found', 404);
  await tx(async (db) => {
    await db.exec('UPDATE wf_leads SET deleted_at = NULL, updated_at = ? WHERE id = ?', [now(), id]);
    await record(db, actor, { kind: 'restored', target_type: 'lead', target_id: id, summary: `Brought back ${lead.company}` });
  });
}

/** Groups and owners already in use, for filters and suggestions. */
export async function leadChoices(): Promise<{ segments: string[]; owners: string[] }> {
  const rows = await query<{ t: string; v: string }>(
    `SELECT DISTINCT 's' t, segment v FROM wf_leads WHERE deleted_at IS NULL AND segment IS NOT NULL
     UNION SELECT DISTINCT 'o' t, owner v FROM wf_leads WHERE deleted_at IS NULL AND owner IS NOT NULL`,
  );
  const pick = (t: string) => rows.filter((r) => r.t === t).map((r) => r.v).sort((a, b) => a.localeCompare(b));
  return { segments: pick('s'), owners: pick('o') };
}

/** Companies whose next step is due by the given day, in the order to work in. */
export async function dueLeads(until: string, limit = 100): Promise<LeadRow[]> {
  if (!isDay(until)) throw new PanelError('That is not a day');
  return query<LeadRow>(
    `SELECT ${ROW} FROM wf_leads WHERE deleted_at IS NULL AND ${OPEN} AND next_date <= ?
     ORDER BY ${WORK_ORDER} LIMIT ${Math.min(limit, 500)}`,
    [until, ...workOrder()],
  );
}

export async function linkEnquiry(id: string, enquiryId: number): Promise<void> {
  await exec('UPDATE wf_leads SET enquiry_id = ? WHERE id = ?', [enquiryId, id]);
}
