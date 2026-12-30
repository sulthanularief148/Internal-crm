import 'server-only';
import { addDays, todayIn } from '@/lib/dates';
import { summarise, type MoneySummary } from '@/lib/ledger';
import type { Stage } from '@/lib/sales';
import { query } from './db';
import { listEnquiries, type EnquiryRow } from './enquiries';
import { dueLeads, pipelineMarks, type LeadRow } from './leads';
import { ledgerRows } from './money';
import { listTasks, type Task } from './tasks';
import { listWeeks, type Week } from './weeks';
import { readTargets, type Targets } from './settings';

export interface Waiting {
  enquiries: number;
  drafts: number;
  proof: number;
  proof_paise: number;
  votes: { id: string; title: string; names: string[] }[];
}

export interface Today {
  day: string;
  /** The newest enquiries that nobody has looked at. How many there are is in `waiting`. */
  enquiries: EnquiryRow[];
  /** Companies to contact now, today's and late ones, in the order to work in. */
  due: LeadRow[];
  soon: LeadRow[];
  tasks: Task[];
  money: MoneySummary;
  marks: { id: string; company: string; stage: Stage; next_date: string | null }[];
  week: Week;
  targets: Targets;
  waiting: Waiting;
}

export async function waiting(): Promise<Waiting> {
  const [counts, votes] = await Promise.all([
    query<{ k: string; n: number; a: string | number | null }>(
      `SELECT 'enquiries' k, COUNT(*) n, 0 a FROM leads WHERE status = 'New'
       UNION ALL SELECT 'drafts', COUNT(*), 0 FROM blog_drafts
       UNION ALL SELECT 'proof', COUNT(*), SUM(amount) FROM wf_entries
         WHERE cancelled_at IS NULL AND (bill_proof IN ('no', 'part') OR pay_proof IN ('no', 'part'))`,
    ),
    query<{ id: string; title: string; partner: string }>(
      `SELECT d.id, d.title, p.name partner FROM wf_decisions d JOIN wf_partners p ON p.active = 1
       LEFT JOIN wf_votes v ON v.decision_id = d.id AND v.partner_id = p.id
       WHERE d.deleted_at IS NULL AND v.vote IS NULL ORDER BY d.asked_on, d.created_at, p.sort`,
    ),
  ]);
  const get = (k: string) => counts.find((c) => c.k === k);
  const asked = new Map<string, { id: string; title: string; names: string[] }>();
  for (const v of votes) {
    const d = asked.get(v.id) ?? { id: v.id, title: v.title, names: [] };
    d.names.push(v.partner);
    asked.set(v.id, d);
  }
  return {
    enquiries: Number(get('enquiries')?.n ?? 0),
    drafts: Number(get('drafts')?.n ?? 0),
    proof: Number(get('proof')?.n ?? 0),
    proof_paise: Number(get('proof')?.a ?? 0),
    votes: [...asked.values()],
  };
}

/** Everything the first screen needs, read side by side. */
export async function today(): Promise<Today> {
  const day = todayIn();
  const [enquiries, leads, tasks, book, marks, weeks, targets, left] = await Promise.all([
    listEnquiries({ status: 'New', limit: 5 }),
    dueLeads(addDays(day, 6), 200),
    listTasks({ list: 'team', due: 'week', limit: 60 }),
    ledgerRows(),
    pipelineMarks(),
    listWeeks(1),
    readTargets(),
    waiting(),
  ]);
  return {
    day,
    enquiries: enquiries.rows,
    due: leads.filter((l) => l.next_date! <= day),
    soon: leads.filter((l) => l.next_date! > day),
    tasks,
    money: summarise(book),
    marks,
    week: weeks[0],
    targets,
    waiting: left,
  };
}
