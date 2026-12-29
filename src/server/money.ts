import 'server-only';
import { Fields, PanelError } from '@/lib/fields';
import { isDay } from '@/lib/dates';
import {
  accountsFor, ENTRY_KINDS, FEE_CATEGORY, KIND_LABEL, LedgerError, partiesOf, projectMoney, PROOF_VALUES, summarise,
  type EntryKind, type LedgerRow, type MoneySummary, type Proof,
} from '@/lib/ledger';
import { rupees } from '@/lib/money';
import { changed, listWords, must, record, type Actor } from './actor';
import { assignments, isDuplicate, like, newId, now, one, query, tx, type Db, type Param } from './db';
import { attach, filesOf, saveFile, type AttachedFile, type FileRole, type Upload } from './files';
import { listPartners, type Partner } from './partners';

export interface Entry {
  id: string;
  no: number;
  on_date: string | null;
  date_note: string | null;
  kind: EntryKind;
  what: string;
  debit: string;
  credit: string;
  amount: number;
  tax: number | null;
  category: string | null;
  supplier: string | null;
  project_id: string | null;
  ref: string | null;
  bill_proof: Proof;
  pay_proof: Proof;
  proof_needed: string | null;
  proof_from: string | null;
  note: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  cancelled_at: string | null;
  cancel_reason: string | null;
}

export type EntryWithFiles = Entry & { files: AttachedFile[] };

const COLUMNS = `id, no, on_date, date_note, kind, what, debit, credit, amount, tax, category, supplier, project_id, ref,
  bill_proof, pay_proof, proof_needed, proof_from, note, created_by, created_at, updated_at, cancelled_at, cancel_reason`;

/** Categories offered before any have been used. */
export const STARTER_CATEGORIES = ['Software', 'Domains and hosting', 'Registration and legal', 'Printing and stationery', 'Travel', 'Marketing', 'Bank charges', 'Office'];

/** The whole book in a few grouped rows, enough for every total and chart. */
export async function ledgerRows(): Promise<LedgerRow[]> {
  const rows = await query<Omit<LedgerRow, 'amount' | 'count'> & { amount: string | number; count: number }>(
    `SELECT LEFT(on_date, 7) month, kind, debit, credit, category, project_id, bill_proof, pay_proof, SUM(amount) amount, COUNT(*) count
     FROM wf_entries WHERE cancelled_at IS NULL
     GROUP BY LEFT(on_date, 7), kind, debit, credit, category, project_id, bill_proof, pay_proof`,
  );
  return rows.map((r) => ({ ...r, amount: Number(r.amount), count: Number(r.count) }));
}

export async function moneySummary(): Promise<MoneySummary> {
  return summarise(await ledgerRows());
}

export interface EntryFilter {
  q?: string;
  kind?: string;
  category?: string;
  partner?: string;
  project?: string;
  proof?: string;
  month?: string;
  cancelled?: boolean;
  limit?: number;
  offset?: number;
}

function where(f: EntryFilter): { sql: string; params: Param[] } {
  const parts = [f.cancelled ? 'cancelled_at IS NOT NULL' : 'cancelled_at IS NULL'];
  const params: Param[] = [];
  if (f.kind && (ENTRY_KINDS as readonly string[]).includes(f.kind)) {
    parts.push('kind = ?');
    params.push(f.kind);
  }
  if (f.category) {
    parts.push('category = ?');
    params.push(f.category);
  }
  if (f.partner) {
    const account = f.partner === 'bank' ? 'bank' : `partner:${f.partner}`;
    parts.push('(debit = ? OR credit = ? OR credit = ?)');
    params.push(account, account, `capital:${f.partner}`);
  }
  if (f.project) {
    parts.push('project_id = ?');
    params.push(f.project);
  }
  if (f.month && /^\d{4}-\d{2}$/.test(f.month)) {
    parts.push('on_date LIKE ?');
    params.push(`${f.month}%`);
  }
  if (f.proof === 'missing') parts.push(`(bill_proof IN ('no', 'na') AND pay_proof IN ('no', 'na') AND (bill_proof = 'no' OR pay_proof = 'no'))`);
  if (f.proof === 'needed') parts.push(`(bill_proof IN ('no', 'part') OR pay_proof IN ('no', 'part'))`);
  if (f.proof === 'complete') parts.push(`bill_proof IN ('yes', 'na') AND pay_proof IN ('yes', 'na')`);
  for (const word of (f.q ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 5)) {
    const digits = word.replace(/[₹,]/g, '');
    parts.push(`(what LIKE ? OR supplier LIKE ? OR ref LIKE ? OR category LIKE ? OR note LIKE ?${/^\d+(\.\d+)?$/.test(digits) ? ' OR amount = ?' : ''})`);
    params.push(...Array<string>(5).fill(like(word)));
    if (/^\d+(\.\d+)?$/.test(digits)) params.push(Math.round(Number(digits) * 100));
  }
  return { sql: parts.join(' AND '), params };
}

export async function listEntries(f: EntryFilter = {}): Promise<{ rows: EntryWithFiles[]; total: number }> {
  const w = where(f);
  const limit = Math.min(Math.max(1, f.limit ?? 50), 1000);
  const offset = Math.max(0, f.offset ?? 0);
  const [rows, count] = await Promise.all([
    query<Entry>(`SELECT ${COLUMNS} FROM wf_entries WHERE ${w.sql} ORDER BY on_date IS NULL, on_date DESC, no DESC LIMIT ${limit} OFFSET ${offset}`, w.params),
    query<{ n: number }>(`SELECT COUNT(*) n FROM wf_entries WHERE ${w.sql}`, w.params),
  ]);
  const files = await filesOf('entry', rows.map((r) => r.id));
  return { rows: rows.map((r) => ({ ...r, files: files.get(r.id) ?? [] })), total: count[0].n };
}

export async function getEntry(id: string): Promise<EntryWithFiles | null> {
  const byNo = /^\d+$/.test(id);
  const row = await one<Entry>(`SELECT ${COLUMNS} FROM wf_entries WHERE ${byNo ? 'no' : 'id'} = ?`, [byNo ? Number(id) : id]);
  if (!row) return null;
  return { ...row, files: (await filesOf('entry', [row.id])).get(row.id) ?? [] };
}

async function needEntry(id: string): Promise<EntryWithFiles> {
  const e = await getEntry(id);
  if (!e) throw new PanelError('That money entry was not found', 404);
  return e;
}

/** Accepts "bank", a partner id, or a partner's name the way people write it. */
export function resolveParty(text: string | null | undefined, partners: Partner[]): string | null | undefined {
  if (text === undefined || text === null) return text;
  const t = text.trim().toLowerCase().replace(/^partner:/, '');
  if (!t) return null;
  if (['bank', 'webfarm', 'webfarm bank', 'company'].includes(t)) return 'bank';
  const exact = partners.find((p) => [p.id, p.name, p.full_name].some((n) => n.toLowerCase() === t));
  if (exact) return `partner:${exact.id}`;
  const near = partners.filter((p) => p.full_name.toLowerCase().split(/[\s()]+/).includes(t));
  return near.length === 1 ? `partner:${near[0].id}` : undefined;
}

function readEntry(f: Fields, partners: Partner[]) {
  const party = (key: 'from' | 'to', label: string) => {
    const raw = f.text(key, { label });
    if (raw === undefined || raw === null) return raw;
    const account = resolveParty(raw, partners);
    return account ?? f.fail(key, `${label}: no partner called "${raw}". Use ${partners.map((p) => p.name).join(', ')} or bank`);
  };
  return {
    kind: f.choice('kind', ENTRY_KINDS, { label: 'Type', required: true }),
    what: f.text('what', { label: 'What it was for', required: true }),
    amount: f.money('amount', { label: 'Amount' }),
    from: party('from', 'Who paid'),
    to: party('to', 'Who received it'),
    on_date: f.day('on_date', { label: 'Date' }),
    date_note: f.text('date_note', { label: 'Date note', max: 120 }),
    tax: f.money('tax', { label: 'Tax in the bill' }),
    category: f.text('category', { label: 'Category', max: 80 }),
    supplier: f.text('supplier', { label: 'Supplier', max: 160 }),
    project_id: f.text('project_id', { label: 'Project', max: 24 }),
    ref: f.text('ref', { label: 'Reference', max: 160 }),
    bill_proof: f.choice('bill_proof', PROOF_VALUES, { label: 'Bill proof' }),
    pay_proof: f.choice('pay_proof', PROOF_VALUES, { label: 'Payment proof' }),
    proof_needed: f.text('proof_needed', { label: 'Proof still needed', max: 500 }),
    proof_from: f.text('proof_from', { label: 'Who can send it', max: 160 }),
    note: f.text('note', { label: 'Note', max: 5000 }),
  };
}

/** What proof each kind of entry needs when nobody has said. */
const NEEDS: Record<EntryKind, { bill: Proof; pay: Proof }> = {
  client: { bill: 'na', pay: 'no' },
  cost: { bill: 'no', pay: 'no' },
  transfer: { bill: 'na', pay: 'no' },
  fee: { bill: 'na', pay: 'na' },
  capital: { bill: 'na', pay: 'no' },
};

function asPanelError(err: unknown): never {
  if (err instanceof LedgerError) throw new PanelError(err.message, 400, { [err.field]: err.message });
  throw err;
}

export interface EntryUpload {
  role: FileRole;
  upload: Upload;
}

/** A file proves the bill or the payment it was added to. */
function provenBy(files: { role: FileRole }[], v: { bill_proof?: Proof | null; pay_proof?: Proof | null }): { bill?: Proof; pay?: Proof } {
  return {
    bill: v.bill_proof ?? (files.some((f) => f.role === 'bill') ? 'yes' : undefined),
    pay: v.pay_proof ?? (files.some((f) => f.role === 'payment') ? 'yes' : undefined),
  };
}

async function checkProject(id: string | null | undefined): Promise<void> {
  if (id && !(await one('SELECT id FROM wf_projects WHERE id = ? AND deleted_at IS NULL', [id]))) {
    throw new PanelError('That project was not found', 400, { project_id: 'That project was not found' });
  }
}

export async function createEntry(actor: Actor, input: Fields, uploads: EntryUpload[] = []): Promise<{ id: string; no: number }> {
  const partners = await listPartners();
  const v = readEntry(input, partners);
  if (v.kind && v.kind !== 'fee' && !v.amount) input.fail('amount', 'Amount is needed');
  if (v.kind === 'fee' && !v.project_id && !v.amount) input.fail('project_id', 'Choose the project, or type the amount');
  input.done();
  await checkProject(v.project_id);

  const kind = v.kind!;
  let amount = v.amount ?? 0;
  if (kind === 'fee' && !amount) {
    const project = (await one<{ work_bp: number; bring_bp: number }>('SELECT work_bp, bring_bp FROM wf_projects WHERE id = ?', [v.project_id!]))!;
    const m = projectMoney(v.project_id!, project, await ledgerRows());
    amount = m.fee_due - m.fee_booked;
    if (amount <= 0) throw new PanelError('There is no fee left to record on this project', 400, { amount: 'No fee is due on this project' });
  }

  let accounts: { debit: string; credit: string };
  try {
    accounts = accountsFor({ ...v, kind });
  } catch (err) {
    asPanelError(err);
  }
  const proof = provenBy(uploads, v);
  const at = now();

  // Entry numbers run 1, 2, 3 with no gaps. If two people save at the same
  // moment, the second one simply tries the next number.
  for (let attempt = 0; ; attempt++) {
    try {
      return await tx(async (db) => {
        const id = newId('ent');
        const [{ no }] = await db.query<{ no: number }>('SELECT COALESCE(MAX(no), 0) + 1 no FROM wf_entries');
        const set = assignments({
          id, no, kind, what: v.what, ...accounts, amount, tax: v.tax, on_date: v.on_date, date_note: v.date_note,
          category: kind === 'fee' ? FEE_CATEGORY : kind === 'cost' ? v.category : null,
          supplier: v.supplier, project_id: v.project_id, ref: v.ref,
          bill_proof: proof.bill ?? NEEDS[kind].bill, pay_proof: proof.pay ?? NEEDS[kind].pay,
          proof_needed: v.proof_needed, proof_from: v.proof_from, note: v.note,
          created_by: actor.name, created_at: at, updated_at: at,
        });
        await db.exec(`INSERT INTO wf_entries SET ${set.sql}`, set.params);
        for (const u of uploads) await attach(db, 'entry', id, await saveFile(db, actor.name, { title: v.what, ...u.upload }), u.role);
        await record(db, actor, {
          kind: 'added', target_type: 'entry', target_id: id,
          summary: `${KIND_LABEL[kind]}: ${v.what}, ${rupees(amount)}`,
        });
        return { id, no };
      });
    } catch (err) {
      if (attempt < 3 && isDuplicate(err)) continue;
      throw err;
    }
  }
}

const WORDS: Record<string, string> = {
  kind: 'type', what: 'description', amount: 'amount', debit: 'receiver', credit: 'payer', on_date: 'date', date_note: 'date note', tax: 'tax',
  category: 'category', supplier: 'supplier', project_id: 'project', ref: 'reference', bill_proof: 'bill proof', pay_proof: 'payment proof',
  proof_needed: 'proof needed', proof_from: 'who has the proof', note: 'note',
};

export async function updateEntry(actor: Actor, id: string, input: Fields): Promise<void> {
  const partners = await listPartners();
  const v = readEntry(input, partners);
  if (input.has('amount') && !v.amount) input.fail('amount', 'Amount is needed');
  for (const k of ['bill_proof', 'pay_proof'] as const) if (input.has(k) && !v[k]) input.fail(k, 'Choose one');
  input.done();
  const before = await needEntry(id);
  if (before.cancelled_at) throw new PanelError('This entry was cancelled. Bring it back before changing it');
  await checkProject(v.project_id);

  const kind = v.kind ?? before.kind;
  const old = partiesOf(before.kind, before.debit, before.credit);
  let accounts: { debit: string; credit: string };
  try {
    accounts = accountsFor({
      kind,
      from: v.from !== undefined ? v.from : old.from,
      to: v.to !== undefined ? v.to : old.to,
      category: v.category !== undefined ? v.category : before.category,
      project_id: v.project_id !== undefined ? v.project_id : before.project_id,
    });
  } catch (err) {
    asPanelError(err);
  }
  const patch: Record<string, Param | undefined> = {
    kind, what: v.what ?? undefined, amount: v.amount ?? undefined, ...accounts, on_date: v.on_date, date_note: v.date_note, tax: v.tax,
    category: kind === 'fee' ? FEE_CATEGORY : kind === 'cost' ? v.category : null,
    supplier: v.supplier, project_id: v.project_id, ref: v.ref, bill_proof: v.bill_proof ?? undefined, pay_proof: v.pay_proof ?? undefined,
    proof_needed: v.proof_needed, proof_from: v.proof_from, note: v.note,
  };
  const diff = changed(before, patch);
  if (!diff.length) return;
  await tx(async (db) => {
    const set = assignments({ ...patch, updated_at: now() });
    await db.exec(`UPDATE wf_entries SET ${set.sql} WHERE id = ?`, [...set.params, before.id]);
    const amount = diff.find((d) => d.field === 'amount');
    await record(db, actor, {
      kind: 'edited', target_type: 'entry', target_id: before.id,
      summary: amount
        ? `Changed the amount of ${before.what} from ${rupees(before.amount)} to ${rupees(v.amount!)}`
        : `Changed the ${listWords([...new Set(diff.map((d) => WORDS[d.field] ?? d.field))])} of ${before.what}`,
      detail: diff,
    });
  });
}

/** Adds proof to an entry and marks what it proves. */
export async function addProof(
  actor: Actor,
  entryId: string,
  files: (EntryUpload | { role: FileRole; file_id: string })[],
  opts: { partOnly?: boolean } = {},
): Promise<string[]> {
  if (!files.length) throw new PanelError('Choose a photo or a file');
  const entry = await needEntry(entryId);
  if (entry.cancelled_at) throw new PanelError('This entry was cancelled. Bring it back before adding proof');
  return tx(async (db) => {
    const ids: string[] = [];
    for (const f of files) {
      let fileId: string;
      if ('file_id' in f) {
        const [hit] = await db.query<{ id: string }>('SELECT id FROM wf_files WHERE id = ? AND deleted_at IS NULL', [f.file_id]);
        if (!hit) throw new PanelError('That file was not found', 404);
        fileId = hit.id;
      } else {
        fileId = await saveFile(db, actor.name, { title: entry.what, ...f.upload });
      }
      await attach(db, 'entry', entry.id, fileId, f.role);
      ids.push(fileId);
    }
    await settleProof(db, entry, files.map((f) => f.role), opts.partOnly ? 'part' : 'yes');
    await record(db, actor, {
      kind: 'proof', target_type: 'entry', target_id: entry.id,
      summary: `Added ${files.some((f) => f.role === 'bill') ? 'the bill' : files.some((f) => f.role === 'payment') ? 'payment proof' : 'a file'} for ${entry.what}`,
      detail: { files: ids },
    });
    return ids;
  });
}

async function settleProof(db: Db, entry: Entry, roles: FileRole[], value: Proof): Promise<void> {
  const bill = roles.includes('bill') ? value : entry.bill_proof;
  const pay = roles.includes('payment') ? value : entry.pay_proof;
  const settled = (p: Proof) => p === 'yes' || p === 'na';
  const set = assignments({
    bill_proof: bill, pay_proof: pay, updated_at: now(),
    ...(settled(bill) && settled(pay) ? { proof_needed: null, proof_from: null } : {}),
  });
  await db.exec(`UPDATE wf_entries SET ${set.sql} WHERE id = ?`, [...set.params, entry.id]);
}

/** Takes a file off an entry. The file itself stays in Receipts. */
export async function detachProof(actor: Actor, entryId: string, fileId: string): Promise<void> {
  must(actor, 'remove');
  const entry = await needEntry(entryId);
  const mine = entry.files.filter((f) => f.id === fileId);
  if (!mine.length) throw new PanelError('That file is not on this entry', 404);
  const left = entry.files.filter((f) => f.id !== fileId);
  const still = (role: FileRole, value: Proof): Proof =>
    mine.some((f) => f.role === role) && !left.some((f) => f.role === role) && value !== 'na' ? 'no' : value;
  await tx(async (db) => {
    await db.exec(`DELETE FROM wf_attachments WHERE target_type = 'entry' AND target_id = ? AND file_id = ?`, [entry.id, fileId]);
    await db.exec('UPDATE wf_entries SET bill_proof = ?, pay_proof = ?, updated_at = ? WHERE id = ?', [
      still('bill', entry.bill_proof), still('payment', entry.pay_proof), now(), entry.id,
    ]);
    await record(db, actor, { kind: 'edited', target_type: 'entry', target_id: entry.id, summary: `Took ${mine[0].title} off ${entry.what}` });
  });
}

/** Cancelled entries stay visible in their own list, with the reason. */
export async function cancelEntry(actor: Actor, id: string, reason: string | null): Promise<void> {
  must(actor, 'remove');
  const e = await needEntry(id);
  if (e.cancelled_at) return;
  if (!reason?.trim()) throw new PanelError('Say why it is being cancelled', 400, { reason: 'Say why it is being cancelled' });
  await tx(async (db) => {
    await db.exec('UPDATE wf_entries SET cancelled_at = ?, cancel_reason = ?, updated_at = ? WHERE id = ?', [now(), reason.trim().slice(0, 255), now(), e.id]);
    await record(db, actor, { kind: 'cancelled', target_type: 'entry', target_id: e.id, summary: `Cancelled ${e.what}, ${rupees(e.amount)}: ${reason.trim()}` });
  });
}

export async function restoreEntry(actor: Actor, id: string): Promise<void> {
  must(actor, 'remove');
  const e = await needEntry(id);
  if (!e.cancelled_at) return;
  await tx(async (db) => {
    await db.exec('UPDATE wf_entries SET cancelled_at = NULL, cancel_reason = NULL, updated_at = ? WHERE id = ?', [now(), e.id]);
    await record(db, actor, { kind: 'restored', target_type: 'entry', target_id: e.id, summary: `Brought back ${e.what}, ${rupees(e.amount)}` });
  });
}

/** Categories and suppliers already in use, most used first. */
export async function moneyChoices(): Promise<{ categories: string[]; suppliers: string[] }> {
  const rows = await query<{ t: string; v: string }>(
    `SELECT 'c' t, category v, COUNT(*) n FROM wf_entries WHERE kind = 'cost' AND category IS NOT NULL GROUP BY category
     UNION ALL SELECT 's' t, supplier v, COUNT(*) n FROM wf_entries WHERE supplier IS NOT NULL GROUP BY supplier
     ORDER BY n DESC, v`,
  );
  const used = rows.filter((r) => r.t === 'c').map((r) => r.v);
  return {
    categories: [...used, ...STARTER_CATEGORIES.filter((c) => !used.some((u) => u.toLowerCase() === c.toLowerCase()))],
    suppliers: rows.filter((r) => r.t === 's').map((r) => r.v),
  };
}

export function checkDay(day: string): string {
  if (!isDay(day)) throw new PanelError('That is not a day');
  return day;
}
