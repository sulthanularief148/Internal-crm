import 'server-only';
import { plainRupees } from '@/lib/money';
import { KIND_LABEL, partnerId } from '@/lib/ledger';
import { RULE_LABEL, type ContactRule } from '@/lib/sales';
import { must, type Actor } from './actor';
import { now, query } from './db';
import { allEnquiries } from './enquiries';
import { listEntries, type EntryWithFiles } from './money';
import { listPartners } from './partners';
import { listSubscribers } from './subscribers';

/** Quotes a cell. A leading = + - @ is defused so Excel never runs it. */
function cell(v: unknown): string {
  if (v === null || v === undefined) return '';
  let t = String(v);
  if (/^[=+\-@\t\r]/.test(t) && !/^[+-]?\d+(\.\d+)?$/.test(t)) t = `'${t}`;
  return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

/** The byte order mark makes Excel read ₹ and Tamil or Arabic names correctly. */
export function toCsv(head: string[], rows: unknown[][]): string {
  return `\uFEFF${[head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;
}

/** Every entry, however many there are. */
async function allEntries(): Promise<EntryWithFiles[]> {
  const out: EntryWithFiles[] = [];
  for (;;) {
    const { rows, total } = await listEntries({ limit: 1000, offset: out.length });
    out.push(...rows);
    if (!rows.length || out.length >= total) return out;
  }
}

export async function moneyCsv(): Promise<string> {
  const [rows, partners, projects] = await Promise.all([
    allEntries(), listPartners(), query<{ id: string; name: string }>('SELECT id, name FROM wf_projects'),
  ]);
  const who = (account: string) => {
    if (account === 'bank') return 'WebFarm bank';
    const id = partnerId(account) ?? (account.startsWith('capital:') ? account.slice(8) : null);
    if (id) return partners.find((p) => p.id === id)?.name ?? id;
    return '';
  };
  return toCsv(
    ['No', 'Date', 'Type', 'What', 'Amount', 'Tax in bill', 'Paid by', 'Received by', 'Category', 'Supplier', 'Project', 'Reference', 'Bill proof', 'Payment proof', 'Files', 'Note'],
    [...rows].sort((a, b) => a.no - b.no).map((e) => [
      e.no, e.on_date ?? e.date_note, KIND_LABEL[e.kind], e.what, plainRupees(e.amount), e.tax === null ? '' : plainRupees(e.tax), who(e.credit), who(e.debit),
      e.category, e.supplier, projects.find((p) => p.id === e.project_id)?.name, e.ref, e.bill_proof, e.pay_proof, e.files.length, e.note,
    ]),
  );
}

export async function companiesCsv(): Promise<string> {
  const rows = await query<Record<string, string | number | null>>(
    `SELECT company, contact_name, segment, city, website, email, phone, stage, owner, next_step, next_date, next_time, fit, noticed, offer, first_sent, last_touch, contact_rule, notes
     FROM wf_leads WHERE deleted_at IS NULL ORDER BY company`,
  );
  return toCsv(
    ['Company', 'Contact', 'Group', 'City', 'Website', 'Email', 'Phone', 'Stage', 'Owner', 'Next step', 'Next date', 'Next time', 'Fit (1 to 5)', 'What we noticed', 'What to offer', 'First message', 'Last contact', 'Contact rule', 'Notes'],
    rows.map(({ contact_rule, notes, ...r }) => [...Object.values(r), contact_rule === 'ok' ? '' : RULE_LABEL[contact_rule as ContactRule], notes]),
  );
}

export async function enquiriesCsv(): Promise<string> {
  const rows = await allEnquiries();
  return toCsv(
    ['Number', 'Received', 'Name', 'Company', 'Role', 'Email', 'Phone', 'Country', 'State', 'City', 'Service', 'Industry', 'Budget', 'Timeline', 'Message', 'Features', 'Current website', 'Technology', 'Status', 'Priority', 'Handled by'],
    rows.map((e) => [
      e.lead_id, e.created_at, e.name, e.company_name, e.job_title, e.email, [e.country_code, e.phone].filter(Boolean).join(' '), e.country, e.state, e.city, e.service_required, e.industry, e.budget, e.preferred_timeline,
      e.description, e.required_features, e.existing_website, e.preferred_technology, e.status, e.priority, e.assigned_executive,
    ]),
  );
}

export async function subscribersCsv(): Promise<string> {
  const { rows } = await listSubscribers({ limit: 10_000 });
  return toCsv(['Name', 'Email', 'Status', 'Agreed to emails', 'Joined'], rows.map((s) => [s.name, s.email, s.status, s.gdpr_consent ? 'Yes' : 'No', s.created_at]));
}

const TABLES = [
  'wf_partners', 'wf_projects', 'wf_entries', 'wf_files', 'wf_attachments', 'wf_decisions', 'wf_votes', 'wf_leads', 'wf_tasks', 'wf_weeks', 'wf_activity', 'leads',
  'subscribers', 'blogs', 'blog_drafts',
] as const;

/** Everything except passwords, keys and the pictures themselves. */
export async function backup(actor: Actor): Promise<Record<string, unknown>> {
  must(actor, 'setup');
  const out: Record<string, unknown> = { format: 'webfarm-panel-backup/1', made_at: now() };
  for (const t of TABLES) out[t] = await query(`SELECT * FROM ${t}`);
  for (const s of out.subscribers as Record<string, unknown>[]) {
    delete s.opt_in_token;
    delete s.verify_token;
  }
  return out;
}
