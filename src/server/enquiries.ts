import 'server-only';
import { randomInt } from 'node:crypto';
import { dayLabel, timeLabel, todayIn } from '@/lib/dates';
import { Fields, PanelError } from '@/lib/fields';
import { budgetOf, ENQUIRY_PRIORITIES, ENQUIRY_STATUSES } from '@/lib/enquiries';
import { changed, must, record, type Actor } from './actor';
import { assignments, exec, moment, now, one, query, stamp, tx, type Param } from './db';
import { attach, filesOf, saveFile, type AttachedFile, type Upload } from './files';
import { createLead, findTwin, getLead, linkEnquiry, logTouch, updateLead } from './leads';
import { matching } from './matching';

/** A message from the contact form on the website (the old "leads" table). */
export interface Enquiry {
  id: number;
  lead_id: string;
  name: string;
  company_name: string | null;
  job_title: string | null;
  email: string;
  phone: string | null;
  country_code: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  service_required: string;
  industry: string | null;
  company_size: string | null;
  description: string;
  required_features: string | null;
  existing_website: string | null;
  preferred_technology: string | null;
  preferred_timeline: string | null;
  contact_preference: string | null;
  budget: string | null;
  document_url: string | null;
  images_url: string | null;
  wireframes_url: string | null;
  status: string;
  priority: string;
  assigned_executive: string;
  internal_notes: string | null;
  activity_history: string | null;
  user_country: string | null;
  browser: string | null;
  device: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  referral_source: string | null;
  created_at: string;
}

export type EnquiryRow = Pick<
  Enquiry,
  'id' | 'lead_id' | 'name' | 'company_name' | 'email' | 'phone' | 'service_required' | 'budget' | 'status' | 'priority' | 'industry' | 'created_at'
> & { pipeline_id: string | null };

/**
 * The number the visitor was given. The website saves enquiries by itself and
 * tells the visitor the number of the row, so that is what the panel shows too.
 * The sorting rule is named because the two halves come with different ones,
 * and a search would then be refused.
 */
export const ENQUIRY_NUMBER = `COALESCE(NULLIF(lead_id, ''), CAST(id AS CHAR)) COLLATE utf8mb4_unicode_ci`;

const COLUMNS = `id, ${ENQUIRY_NUMBER} lead_id, name, company_name, job_title, email, phone, country_code, country, state, city, service_required, industry, company_size,
  description, required_features, existing_website, preferred_technology, preferred_timeline, contact_preference, budget, document_url, images_url,
  wireframes_url, status, priority, assigned_executive, internal_notes, activity_history, user_country, browser, device, utm_source, utm_medium,
  utm_campaign, utm_term, utm_content, referral_source, ${moment('created_at')} created_at`;

export interface EnquiryFilter {
  q?: string;
  status?: string;
  priority?: string;
  industry?: string;
  limit?: number;
  offset?: number;
}

function where(f: EnquiryFilter): { sql: string; params: Param[] } {
  const parts = ['1 = 1'];
  const params: Param[] = [];
  for (const k of ['status', 'priority', 'industry'] as const) {
    if (f[k]) {
      parts.push(`e.${k} = ?`);
      params.push(f[k]!);
    }
  }
  const words = matching(f.q, ['e.name', 'e.company_name', 'e.email', 'e.phone', 'e.service_required', ENQUIRY_NUMBER], { phone: 'e.phone' });
  if (words) {
    parts.push(words.sql);
    params.push(...words.params);
  }
  return { sql: parts.join(' AND '), params };
}

export async function listEnquiries(f: EnquiryFilter = {}): Promise<{ rows: EnquiryRow[]; total: number }> {
  const w = where(f);
  const limit = Math.min(Math.max(1, f.limit ?? 40), 500);
  const offset = Math.max(0, f.offset ?? 0);
  const [rows, count] = await Promise.all([
    query<EnquiryRow>(
      `SELECT e.id, ${ENQUIRY_NUMBER} lead_id, e.name, e.company_name, e.email, e.phone, e.service_required, e.budget, e.status, e.priority, e.industry, ${moment('e.created_at')} created_at,
         (SELECT l.id FROM wf_leads l WHERE l.enquiry_id = e.id AND l.deleted_at IS NULL LIMIT 1) pipeline_id
       FROM leads e WHERE ${w.sql} ORDER BY e.created_at DESC, e.id DESC LIMIT ${limit} OFFSET ${offset}`,
      w.params,
    ),
    query<{ n: number }>(`SELECT COUNT(*) n FROM leads e WHERE ${w.sql}`, w.params),
  ]);
  return { rows, total: count[0].n };
}

export async function allEnquiries(f: EnquiryFilter = {}): Promise<Enquiry[]> {
  const w = where(f);
  return query<Enquiry>(`SELECT ${COLUMNS} FROM leads e WHERE ${w.sql} ORDER BY e.created_at DESC, e.id DESC LIMIT 10000`, w.params);
}

export async function enquiryCounts(): Promise<{ status: string; n: number }[]> {
  return query('SELECT status, COUNT(*) n FROM leads GROUP BY status');
}

export async function enquiryIndustries(): Promise<string[]> {
  const rows = await query<{ v: string }>(`SELECT DISTINCT industry v FROM leads WHERE industry IS NOT NULL AND industry <> '' ORDER BY industry LIMIT 100`);
  return rows.map((r) => r.v);
}

export async function getEnquiry(id: number): Promise<(Enquiry & { files: AttachedFile[]; pipeline_id: string | null }) | null> {
  if (!Number.isInteger(id) || id < 1) return null;
  const [row, files, lead] = await Promise.all([
    one<Enquiry>(`SELECT ${COLUMNS} FROM leads WHERE id = ?`, [id]),
    filesOf('enquiry', [String(id)]),
    one<{ id: string }>('SELECT id FROM wf_leads WHERE enquiry_id = ? AND deleted_at IS NULL LIMIT 1', [id]),
  ]);
  return row ? { ...row, files: files.get(String(id)) ?? [], pipeline_id: lead?.id ?? null } : null;
}

async function needEnquiry(id: number): Promise<Enquiry> {
  const e = await getEnquiry(id);
  if (!e) throw new PanelError('That enquiry was not found', 404);
  return e;
}

export interface EnquiryNote {
  id?: string;
  author?: string;
  role?: string;
  text: string;
  timestamp?: string;
}

/** Notes were saved by the old panel as a JSON list, or as plain text. */
export function readNotes(raw: string | null): EnquiryNote[] {
  if (!raw?.trim()) return [];
  try {
    const list = JSON.parse(raw) as unknown;
    if (Array.isArray(list)) return list.filter((n): n is EnquiryNote => !!n && typeof (n as EnquiryNote).text === 'string');
  } catch {
    /* plain text, handled below */
  }
  return [{ text: raw }];
}

export async function updateEnquiry(actor: Actor, id: number, input: Fields): Promise<void> {
  const v = {
    status: input.choice('status', ENQUIRY_STATUSES, { label: 'Status' }),
    priority: input.choice('priority', ENQUIRY_PRIORITIES, { label: 'Priority' }),
    assigned_executive: input.text('assigned_executive', { label: 'Owner', max: 150 }),
  };
  input.done();
  const before = await needEnquiry(id);
  const patch = {
    status: v.status ?? undefined,
    priority: v.priority ?? undefined,
    assigned_executive: v.assigned_executive === undefined ? undefined : (v.assigned_executive ?? 'Unassigned'),
  };
  const diff = changed(before, patch);
  if (!diff.length) return;
  const words: Record<string, string> = { status: 'Status', priority: 'Priority', assigned_executive: 'Owner' };
  await tx(async (db) => {
    const set = assignments(patch);
    await db.exec(`UPDATE leads SET ${set.sql} WHERE id = ?`, [...set.params, id]);
    await record(db, actor, {
      kind: 'edited', target_type: 'enquiry', target_id: String(id),
      summary: `${before.name}: ${diff.map((d) => `${words[d.field].toLowerCase()} ${d.from} to ${d.to}`).join(', ')}`,
      detail: diff,
    });
  });
}

export async function addEnquiryNote(actor: Actor, id: number, input: Fields): Promise<void> {
  const text = input.text('note', { label: 'Note', required: true, max: 5000 });
  input.done();
  const before = await needEnquiry(id);
  const at = now();
  const notes = [...readNotes(before.internal_notes), { id: `note_${Date.now()}`, author: actor.name, role: actor.role, text: text!, timestamp: at }];
  await tx(async (db) => {
    await db.exec('UPDATE leads SET internal_notes = ? WHERE id = ?', [JSON.stringify(notes), id]);
    await record(db, actor, { kind: 'note', target_type: 'enquiry', target_id: String(id), summary: `Note on ${before.name}`, detail: { note: text } });
  });
}

/** Removes a person's details for good. There is no way back from this one. */
export async function removeEnquiry(actor: Actor, id: number): Promise<void> {
  must(actor, 'remove');
  const e = await needEnquiry(id);
  await tx(async (db) => {
    const files = await db.query<{ file_id: string }>(`SELECT file_id FROM wf_attachments WHERE target_type = 'enquiry' AND target_id = ?`, [String(id)]);
    for (const f of files) {
      await db.exec('DELETE FROM wf_blobs WHERE file_id = ?', [f.file_id]);
      await db.exec('DELETE FROM wf_files WHERE id = ?', [f.file_id]);
    }
    await db.exec(`DELETE FROM wf_attachments WHERE target_type = 'enquiry' AND target_id = ?`, [String(id)]);
    await db.exec('UPDATE wf_leads SET enquiry_id = NULL WHERE enquiry_id = ?', [id]);
    await db.exec('DELETE FROM leads WHERE id = ?', [id]);
    await record(db, actor, { kind: 'removed', target_type: 'enquiry', target_id: String(id), summary: `Removed the enquiry ${e.lead_id}` });
  });
}

/**
 * Puts an enquiry into the pipeline as a company, with what they wrote. When
 * we already know them, the enquiry joins that company instead of making a
 * second one, and fills in the details that were still empty. Either way it is
 * due today, so that nobody who wrote to us drops out of sight.
 */
export async function enquiryToPipeline(actor: Actor, id: number): Promise<{ id: string; known: boolean }> {
  const e = await getEnquiry(id);
  if (!e) throw new PanelError('That enquiry was not found', 404);
  if (e.pipeline_id) return { id: e.pipeline_id, known: true };
  const company = e.company_name || e.name;
  const phone = [e.country_code && e.phone && !e.phone.startsWith('+') ? e.country_code : null, e.phone].filter(Boolean).join(' ');
  const details = {
    contact_name: e.name.slice(0, 160),
    city: [e.city, e.country].filter(Boolean).join(', ').slice(0, 160),
    website: e.existing_website ?? '',
    email: e.email,
    phone: phone.slice(0, 160),
  };
  const wish = [e.service_required, budgetOf(e) && `budget ${budgetOf(e)}`].filter(Boolean).join(', ');
  // It is in good hands now, but nobody has contacted them yet.
  const done = () => exec(`UPDATE leads SET status = 'Qualified' WHERE id = ? AND status = 'New'`, [id]).catch(() => undefined);
  const today = todayIn();
  const step = (what: string) => `${e.status === 'New' ? 'Answer' : 'Follow up on'} their ${what}`;

  const twin = await findTwin({ company, ...details });
  if (twin) {
    const lead = (await getLead(twin.id))!;
    const empty = Object.entries(details).filter(([k, v]) => v && !lead[k as keyof typeof details]);
    if (empty.length) await updateLead(actor, twin.id, new Fields(Object.fromEntries(empty), { partial: true }));
    const when = lead.next_date && lead.next_date >= today ? `, ${dayLabel(lead.next_date)}${lead.next_time ? ` at ${timeLabel(lead.next_time)}` : ''}` : '';
    await logTouch(actor, twin.id, new Fields({
      kind: 'note',
      note: `Enquiry from the website: ${wish}.\n${e.description}`.slice(0, 5000),
      next_step: `${step('new enquiry')}${lead.next_step ? `. Then: ${lead.next_step}${when}` : ''}`.slice(0, 2000),
      next_date: today,
      ...(['New', 'Won', 'Lost'].includes(lead.stage) ? { stage: 'Warm' } : {}),
    }));
    await linkEnquiry(twin.id, id);
    await done();
    return { id: twin.id, known: true };
  }

  const input = new Fields({
    company,
    ...details,
    segment: 'Website enquiry',
    noticed: e.description.slice(0, 5000),
    offer: wish,
    stage: 'Warm',
    fit: '4',
    next_step: step('enquiry'),
    next_date: today,
  });
  const lead = await createLead(actor, input, { enquiry_id: id });
  await done();
  return { id: lead, known: false };
}

const LETTERS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function publicId(prefix: string): string {
  let out = '';
  for (let i = 0; i < 6; i++) out += LETTERS[randomInt(LETTERS.length)];
  return `${prefix}-${out}`;
}

export type NewEnquiry = Partial<Record<
  | 'company_name' | 'job_title' | 'phone' | 'country_code' | 'country' | 'state' | 'city' | 'industry' | 'company_size' | 'required_features'
  | 'existing_website' | 'preferred_technology' | 'preferred_timeline' | 'contact_preference' | 'user_country' | 'browser' | 'device' | 'utm_source'
  | 'utm_medium' | 'utm_campaign' | 'utm_term' | 'utm_content' | 'referral_source' | 'ip_address',
  string
>> & { name: string; email: string; service_required: string; description: string; budget: string };

/** The column widths, so one long answer never loses the whole enquiry. */
const WIDTH: Record<string, number> = {
  name: 255, company_name: 255, job_title: 255, email: 255, phone: 50, country_code: 10, country: 100, state: 100, city: 100, service_required: 255,
  industry: 255, company_size: 100, existing_website: 255, preferred_technology: 255, preferred_timeline: 100, contact_preference: 100, budget: 100,
  user_country: 100, browser: 255, device: 100, utm_source: 100, utm_medium: 100, utm_campaign: 100, utm_term: 100, utm_content: 100,
  referral_source: 255, ip_address: 100, description: 16_000, required_features: 16_000,
};

const VISITOR: Actor = { id: 'website', name: 'Website', role: 'website', partner_id: null };

/** Saves what a visitor sent. Files are kept with it, never on the server disk. */
export async function insertEnquiry(data: NewEnquiry, files: { key: string; upload: Upload }[] = []): Promise<{ id: number; lead_id: string }> {
  const lead_id = publicId('WF-LEAD');
  const at = now();
  const row: Record<string, Param> = {};
  for (const [k, max] of Object.entries(WIDTH)) row[k] = (data[k as keyof NewEnquiry] ?? '').trim().slice(0, max) || null;
  return tx(async (db) => {
    const set = assignments({
      ...row, lead_id, status: 'New', priority: 'Medium', assigned_executive: 'Unassigned', internal_notes: '', reminders: '[]',
      activity_history: JSON.stringify([{ timestamp: at, action: 'Lead created via portal', executive: 'System' }]), created_at: stamp(at),
    });
    const { insertId } = await db.exec(`INSERT INTO leads SET ${set.sql}`, set.params);
    const links: Record<string, string> = {};
    for (const f of files) {
      const fileId = await saveFile(db, 'Website', { ...f.upload, title: `${data.name}: ${f.upload.name}` });
      await attach(db, 'enquiry', String(insertId), fileId, 'other');
      const column = f.key.startsWith('image') ? 'images_url' : f.key.startsWith('wireframe') ? 'wireframes_url' : 'document_url';
      links[column] ??= `/files/${fileId}`;
    }
    if (Object.keys(links).length) {
      const s = assignments(links);
      await db.exec(`UPDATE leads SET ${s.sql} WHERE id = ?`, [...s.params, insertId]);
    }
    await record(db, VISITOR, { kind: 'arrived', target_type: 'enquiry', target_id: String(insertId), summary: `New enquiry from ${data.name}: ${data.service_required}` });
    return { id: insertId, lead_id };
  });
}
