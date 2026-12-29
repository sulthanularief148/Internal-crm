import 'server-only';
import { Fields, PanelError } from '@/lib/fields';
import { isDay, mondayOf, todayIn } from '@/lib/dates';
import { accountsFor, ENTRY_KINDS, FEE_CATEGORY, LedgerError, PROOF_VALUES, type EntryKind } from '@/lib/ledger';
import { CONTACT_RULES, PROJECT_STATUSES, STAGES, TASK_STATUSES } from '@/lib/sales';
import { andList, plural } from '@/lib/words';
import { must, record, type Actor } from './actor';
import { assignments, newId, now, one, query, tx, type Db, type Param } from './db';
import { attach, FILE_ROLES, saveFile, type FileRole } from './files';
import { readSetting, writeSetting } from './settings';
import { TASK_LISTS } from './tasks';

/**
 * Brings data in from the old sheets. Every row carries a "ref", its name in
 * the old file. A ref that is already here is skipped, so a file can be sent
 * twice, or in parts, and never makes a copy or changes anything.
 */
export interface Bundle {
  format: 'webfarm-panel/1';
  partners?: Row[];
  projects?: Row[];
  files?: Row[];
  entries?: Row[];
  decisions?: Row[];
  leads?: Row[];
  tasks?: Row[];
  weeks?: Row[];
}
type Row = Record<string, unknown>;

const NAMES: Record<keyof Omit<Bundle, 'format'>, [string, string?]> = {
  partners: ['partner'], projects: ['project'], files: ['receipt'], entries: ['money entry', 'money entries'], decisions: ['partner question'], leads: ['company', 'companies'], tasks: ['task'], weeks: ['week'],
};

export type ImportCounts = Record<string, { added: number; already: number }>;

export interface ImportState {
  open: boolean;
  closed_at: string | null;
}

/** Open on a new panel, and closed for good once the data has been checked. */
export async function importState(): Promise<ImportState> {
  const s = await readSetting<{ closed_at: string | null }>('import', { closed_at: null });
  return { open: !s.closed_at, closed_at: s.closed_at };
}

export async function closeImport(actor: Actor): Promise<void> {
  await tx(async (db) => {
    await writeSetting('import', { closed_at: now() }, db);
    await record(db, actor, { kind: 'edited', target_type: 'setup', target_id: 'import', summary: 'Closed the import from the old sheets' });
  });
}

export async function openImport(actor: Actor): Promise<void> {
  must(actor, 'setup');
  await tx(async (db) => {
    await writeSetting('import', { closed_at: null }, db);
    await record(db, actor, { kind: 'edited', target_type: 'setup', target_id: 'import', summary: 'Opened the import from the old sheets again' });
  });
}

const REFS: Record<string, string> = { projects: 'wf_projects', files: 'wf_files', entries: 'wf_entries', decisions: 'wf_decisions', leads: 'wf_leads', tasks: 'wf_tasks' };

async function idByRef(db: Db, table: keyof typeof REFS, ref: unknown): Promise<string | null> {
  if (ref === null || ref === undefined || ref === '') return null;
  const [hit] = await db.query<{ id: string }>(`SELECT id FROM ${REFS[table]} WHERE import_ref = ?`, [String(ref)]);
  if (!hit) throw new PanelError(`Nothing called "${ref}" in ${table} yet. Send that part first`);
  return hit.id;
}

/** Reads one row, and names it in the message when something is wrong. */
function reader(part: string, row: Row): { f: Fields; ref: string; done(): void } {
  const ref = typeof row.ref === 'string' || typeof row.ref === 'number' ? String(row.ref).trim().slice(0, 80) : '';
  if (!ref) throw new PanelError(`Every row in ${part} needs a ref`);
  const f = new Fields(Object.fromEntries(Object.entries(row).filter(([k]) => k !== 'ref')));
  return {
    f,
    ref,
    done() {
      const first = Object.values(f.errors)[0];
      if (first) throw new PanelError(`${part} "${ref}": ${first}`, 400, f.errors);
    },
  };
}

export async function runImport(actor: Actor, bundle: Bundle): Promise<ImportCounts> {
  if (!(await importState()).open) throw new PanelError('The import is closed. The owner can open it again in Settings', 403);
  if (bundle?.format !== 'webfarm-panel/1') throw new PanelError('That is not a WebFarm panel file');
  for (const [k, v] of Object.entries(bundle)) if (k !== 'format' && v !== undefined && !Array.isArray(v)) throw new PanelError(`${k} should be a list`);
  const at = now();
  const counts: ImportCounts = {};
  const tally = (part: string, added: boolean) => {
    const c = (counts[part] ??= { added: 0, already: 0 });
    c[added ? 'added' : 'already'] += 1;
  };

  await tx(async (db) => {
    const seen = async (part: keyof typeof REFS, ref: string) => {
      const [hit] = await db.query(`SELECT id FROM ${REFS[part]} WHERE import_ref = ?`, [ref]);
      return !!hit;
    };
    const insert = async (table: string, row: Record<string, Param | undefined>) => {
      const set = assignments(row);
      await db.exec(`INSERT INTO ${table} SET ${set.sql}`, set.params);
    };

    let sort = 0;
    for (const row of bundle.partners ?? []) {
      sort += 1;
      const { f, ref, done } = reader('partners', row);
      if (!/^[a-z0-9-]{1,24}$/.test(ref)) throw new PanelError('A partner ref is a short name in small letters');
      const [hit] = await db.query('SELECT id FROM wf_partners WHERE id = ?', [ref]);
      const v = {
        name: f.text('name', { label: 'Name', required: true, max: 80 }), full_name: f.text('full_name', { label: 'Full name', required: true, max: 160 }),
        share_bp: f.percent('share', { label: 'Share', required: true }), capital_paise: f.money('capital', { label: 'Capital' }) ?? 0,
      };
      done();
      if (!hit) await insert('wf_partners', { ...v, id: ref, sort, created_at: at, updated_at: at });
      tally('partners', !hit);
    }
    const partners = await db.query<{ id: string; share_bp: number }>('SELECT id, share_bp FROM wf_partners');
    if (bundle.partners?.length && partners.reduce((a, p) => a + p.share_bp, 0) !== 10_000) throw new PanelError('The profit shares do not add up to 100%');
    const partner = (f: Fields, key: string, label: string) => {
      const id = f.text(key, { label, max: 24 });
      if (id && !partners.some((p) => p.id === id)) f.fail(key, `${label}: no partner "${id}"`);
      return id ?? null;
    };
    const party = (f: Fields, key: string, label: string) => {
      const t = f.text(key, { label, max: 40 });
      if (!t || t === 'bank') return t ?? null;
      if (!partners.some((p) => p.id === t)) f.fail(key, `${label}: no partner "${t}"`);
      return `partner:${t}`;
    };

    for (const row of bundle.projects ?? []) {
      const { f, ref, done } = reader('projects', row);
      const v = {
        name: f.text('name', { label: 'Name', required: true, max: 200 }), client: f.text('client', { label: 'Client', max: 200 }),
        status: f.choice('status', PROJECT_STATUSES, { label: 'Status' }) ?? 'active', price_paise: f.money('price', { label: 'Price' }),
        worker_id: partner(f, 'worker', 'Worker'), bringer_id: partner(f, 'bringer', 'Bringer'), work_bp: f.percent('work_fee', { label: 'Work fee' }) ?? 0,
        bring_bp: f.percent('bring_fee', { label: 'Client fee' }) ?? 0, url: f.link('url', { label: 'Website' }), started_on: f.day('started_on', { label: 'Start' }),
        due_on: f.day('due_on', { label: 'Due' }), notes: f.text('notes', { label: 'Notes', max: 20_000 }),
      };
      done();
      const isNew = !(await seen('projects', ref));
      if (isNew) await insert('wf_projects', { ...v, id: newId('proj'), import_ref: ref, created_at: at, updated_at: at });
      tally('projects', isNew);
    }

    for (const row of bundle.files ?? []) {
      const { f, ref, done } = reader('files', { ...row, data: undefined, view: undefined, thumb: undefined });
      const name = f.text('name', { label: 'File name', required: true });
      const title = f.text('title', { label: 'Title' });
      const detail = f.text('detail', { label: 'Detail', max: 500 });
      const source_url = f.link('source_url', { label: 'Source' });
      const width = f.int('width', { label: 'Width', min: 1, max: 20_000 });
      const height = f.int('height', { label: 'Height', min: 1, max: 20_000 });
      const is_copy = f.flag('is_copy');
      done();
      const isNew = !(await seen('files', ref));
      if (isNew) {
        const bytes = (k: string) => (typeof row[k] === 'string' ? Buffer.from(row[k] as string, 'base64') : null);
        await saveFile(db, actor.name, {
          name: name!, title, detail, source_url, width, height, is_copy, import_ref: ref, bytes: bytes('data') ?? Buffer.alloc(0), view: bytes('view'), thumb: bytes('thumb'),
        });
      }
      tally('files', isNew);
    }

    const [{ no: lastNo }] = await db.query<{ no: number }>('SELECT COALESCE(MAX(no), 0) no FROM wf_entries');
    let next = lastNo;
    for (const row of bundle.entries ?? []) {
      const { f, ref, done } = reader('entries', { ...row, files: undefined });
      const kind = f.choice('kind', ENTRY_KINDS, { label: 'Type', required: true }) as EntryKind;
      const v = {
        what: f.text('what', { label: 'What', required: true }), amount: f.money('amount', { label: 'Amount', required: true }), tax: f.money('tax', { label: 'Tax' }),
        on_date: f.day('on_date', { label: 'Date' }), date_note: f.text('date_note', { label: 'Date note', max: 120 }), category: f.text('category', { label: 'Category', max: 80 }),
        supplier: f.text('supplier', { label: 'Supplier', max: 160 }), ref: f.text('reference', { label: 'Reference', max: 160 }),
        bill_proof: f.choice('bill_proof', PROOF_VALUES, { label: 'Bill proof', required: true }), pay_proof: f.choice('pay_proof', PROOF_VALUES, { label: 'Payment proof', required: true }),
        proof_needed: f.text('proof_needed', { label: 'Proof needed', max: 500 }), proof_from: f.text('proof_from', { label: 'Proof from', max: 160 }),
        note: f.text('note', { label: 'Note', max: 5000 }),
      };
      const from = party(f, 'from', 'From');
      const to = party(f, 'to', 'To');
      const project = f.text('project', { label: 'Project', max: 80 });
      done();
      const isNew = !(await seen('entries', ref));
      if (isNew) {
        const project_id = await idByRef(db, 'projects', project);
        let accounts;
        try {
          accounts = accountsFor({ kind, from, to, category: v.category, project_id });
        } catch (err) {
          if (err instanceof LedgerError) throw new PanelError(`entries "${ref}": ${err.message}`);
          throw err;
        }
        const id = newId('ent');
        next += 1;
        await insert('wf_entries', {
          ...v, id, no: next, kind, ...accounts, project_id, category: kind === 'fee' ? FEE_CATEGORY : kind === 'cost' ? v.category : null,
          import_ref: ref, created_by: actor.name, created_at: at, updated_at: at,
        });
        for (const x of Array.isArray(row.files) ? (row.files as { ref: string; role: FileRole }[]) : []) {
          if (!FILE_ROLES.includes(x.role)) throw new PanelError(`entries "${ref}": a file is a bill, payment or other`);
          await attach(db, 'entry', id, (await idByRef(db, 'files', x.ref))!, x.role);
        }
      }
      tally('entries', isNew);
    }

    for (const row of bundle.decisions ?? []) {
      const { f, ref, done } = reader('decisions', { ...row, votes: undefined, files: undefined });
      const v = {
        title: f.text('title', { label: 'Question', required: true }), detail: f.text('detail', { label: 'Detail', max: 5000 }),
        needs_bp: f.percent('needs', { label: 'Needs' }) ?? 5001, asked_on: f.day('asked_on', { label: 'Asked on' }) ?? todayIn(),
      };
      done();
      const isNew = !(await seen('decisions', ref));
      if (isNew) {
        const id = newId('dec');
        await insert('wf_decisions', { ...v, id, import_ref: ref, created_by: actor.name, created_at: at });
        for (const vote of Array.isArray(row.votes) ? (row.votes as Row[]) : []) {
          const who = String(vote.partner ?? '');
          if (!partners.some((p) => p.id === who) || (vote.vote !== 'yes' && vote.vote !== 'no')) throw new PanelError(`decisions "${ref}": a vote is not readable`);
          await insert('wf_votes', { decision_id: id, partner_id: who, vote: vote.vote, how: String(vote.how ?? '').slice(0, 160) || null, at });
        }
        for (const x of Array.isArray(row.files) ? (row.files as string[]) : []) await attach(db, 'decision', id, (await idByRef(db, 'files', x))!, 'other');
      }
      tally('decisions', isNew);
    }

    for (const row of bundle.leads ?? []) {
      const { f, ref, done } = reader('leads', row);
      const v = {
        company: f.text('company', { label: 'Company', required: true }), contact_name: f.text('contact_name', { label: 'Contact', max: 160 }),
        segment: f.text('segment', { label: 'Group', max: 120 }), city: f.text('city', { label: 'City', max: 160 }), website: f.text('website', { label: 'Website', max: 500 }),
        email: f.text('email', { label: 'Email' }), phone: f.text('phone', { label: 'Phone', max: 160 }), noticed: f.text('noticed', { label: 'Noticed', max: 5000 }),
        offer: f.text('offer', { label: 'Offer', max: 5000 }), fit: f.int('fit', { label: 'Fit', min: 1, max: 5 }), stage: f.choice('stage', STAGES, { label: 'Stage' }) ?? 'New',
        owner: f.text('owner', { label: 'Owner', max: 80 }), next_step: f.text('next_step', { label: 'Next step', max: 2000 }), next_date: f.day('next_date', { label: 'Next date' }),
        next_time: f.time('next_time', { label: 'Time' }), first_sent: f.day('first_sent', { label: 'First sent' }), last_touch: f.day('last_touch', { label: 'Last contact' }),
        notes: f.text('notes', { label: 'Notes', max: 20_000 }), contact_rule: f.choice('contact_rule', CONTACT_RULES, { label: 'Rule' }) ?? 'ok',
        rule_note: f.text('rule_note', { label: 'Rule note' }),
      };
      done();
      const isNew = !(await seen('leads', ref));
      if (isNew) await insert('wf_leads', { ...v, id: newId('lead'), stage_at: at, import_ref: ref, created_at: at, updated_at: at });
      tally('leads', isNew);
    }

    for (const row of bundle.tasks ?? []) {
      const { f, ref, done } = reader('tasks', row);
      const v = {
        title: f.text('title', { label: 'Task', required: true, max: 5000 }), list: f.choice('list', TASK_LISTS, { label: 'List' }) ?? 'team',
        agent: f.text('agent', { label: 'In charge', max: 120 }), who: f.text('who', { label: 'Who acts', max: 200 }), due: f.day('due', { label: 'Due' }),
        due_note: f.text('due_note', { label: 'Due note', max: 120 }), status: f.choice('status', TASK_STATUSES, { label: 'Status' }) ?? 'todo',
        status_note: f.text('status_note', { label: 'Status note' }), result: f.text('result', { label: 'Result', max: 10_000 }),
        added_on: f.day('added_on', { label: 'Added' }) ?? todayIn(),
      };
      done();
      const isNew = !(await seen('tasks', ref));
      if (isNew) {
        await insert('wf_tasks', {
          ...v, id: newId('task'), done_at: v.status === 'done' || v.status === 'dropped' ? `${v.added_on}T12:00:00.000Z` : null, import_ref: ref, created_at: at, updated_at: at,
        });
      }
      tally('tasks', isNew);
    }

    for (const row of bundle.weeks ?? []) {
      const { f, ref, done } = reader('weeks', { ...row, ref: row.week ?? row.ref });
      if (!isDay(ref) || mondayOf(ref) !== ref) throw new PanelError(`weeks "${ref}": a week is named by its Monday`);
      const n = (k: string) => f.int(k, { label: k, min: 0, max: 100_000 }) ?? null;
      const v = {
        touches: n('touches'), conversations: n('conversations'), meetings: n('meetings'), proposals: n('proposals'), wins: n('wins'),
        signed_paise: f.money('signed', { label: 'Signed' }) ?? null, note: f.text('note', { label: 'Note', max: 5000 }) ?? null,
      };
      done();
      const [hit] = await db.query('SELECT week FROM wf_weeks WHERE week = ?', [ref]);
      if (!hit) await insert('wf_weeks', { ...v, week: ref, updated_at: at });
      tally('weeks', !hit);
    }

    const added = Object.entries(counts).filter(([, c]) => c.added).map(([k, c]) => plural(c.added, ...NAMES[k as keyof typeof NAMES]));
    if (added.length) await record(db, actor, { kind: 'imported', target_type: 'setup', target_id: 'import', summary: `Brought in ${andList(added)} from the old sheets` });
  });
  return counts;
}

/** How many rows of each kind the panel holds, to compare with the old files. */
export async function rowCounts(): Promise<Record<string, number>> {
  const tables = { partners: 'wf_partners', projects: 'wf_projects', files: 'wf_files', entries: 'wf_entries', decisions: 'wf_decisions', leads: 'wf_leads', tasks: 'wf_tasks', weeks: 'wf_weeks' };
  const rows = await query<{ k: string; n: number }>(Object.entries(tables).map(([k, t]) => `SELECT '${k}' k, COUNT(*) n FROM ${t}`).join(' UNION ALL '));
  return Object.fromEntries(rows.map((r) => [r.k, Number(r.n)]));
}

export async function isEmptyPanel(): Promise<boolean> {
  const r = await one<{ n: number }>('SELECT (SELECT COUNT(*) FROM wf_partners) + (SELECT COUNT(*) FROM wf_leads) + (SELECT COUNT(*) FROM wf_entries) n');
  return !Number(r!.n);
}
