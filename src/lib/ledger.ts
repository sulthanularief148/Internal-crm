import { percentOf } from './money';

/**
 * The money rules. Every entry moves one amount from one account to another
 * (a debit and a credit), so the book balances by construction and every total
 * on screen is worked out from the entries, never typed in.
 *
 * Accounts are short codes:
 *   bank               the company's bank account
 *   partner:<id>       what WebFarm owes a partner (or the partner owes it)
 *   capital:<id>       capital a partner has paid in, kept apart from loans
 *   income:<project>   money from clients
 *   cost:<category>    bills and fees
 */

export const ENTRY_KINDS = ['client', 'cost', 'transfer', 'fee', 'capital'] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];

export const KIND_LABEL: Record<EntryKind, string> = {
  client: 'Money from a client',
  cost: 'Bill or cost',
  transfer: 'Money between partners',
  fee: 'Project fee',
  capital: 'Partner capital',
};

export const PROOF_VALUES = ['yes', 'part', 'no', 'na'] as const;
export type Proof = (typeof PROOF_VALUES)[number];
export type ProofState = 'complete' | 'part' | 'missing';

export const PROOF_LABEL: Record<ProofState, string> = {
  complete: 'Proof complete',
  part: 'Part proof',
  missing: 'No proof yet',
};

export const FEE_CATEGORY = 'Partner project fees';

export interface EntryParties {
  kind: EntryKind;
  /** Who the money came from: "bank" or "partner:<id>". */
  from?: string | null;
  /** Who received it: "bank" or "partner:<id>". */
  to?: string | null;
  category?: string | null;
  project_id?: string | null;
}

/** A mistake in what was entered, worded for the person who entered it. */
export class LedgerError extends Error {
  constructor(message: string, public field: string) {
    super(message);
  }
}

export function partnerId(account: string | null | undefined): string | null {
  return account?.startsWith('partner:') ? account.slice(8) : null;
}

export function accountsFor(e: EntryParties): { debit: string; credit: string } {
  switch (e.kind) {
    case 'client':
      if (!e.to) throw new LedgerError('Choose who received the money', 'to');
      return { debit: e.to, credit: `income:${e.project_id || 'other'}` };
    case 'cost':
      if (!e.from) throw new LedgerError('Choose who paid the bill', 'from');
      if (!e.category) throw new LedgerError('Choose a category', 'category');
      return { debit: `cost:${e.category}`, credit: e.from };
    case 'transfer':
      if (!e.from) throw new LedgerError('Choose who gave the money', 'from');
      if (!e.to) throw new LedgerError('Choose who received the money', 'to');
      if (e.from === e.to) throw new LedgerError('The giver and the receiver are the same', 'to');
      return { debit: e.to, credit: e.from };
    case 'fee':
      if (!partnerId(e.to)) throw new LedgerError('Choose the partner who earned the fee', 'to');
      return { debit: `cost:${FEE_CATEGORY}`, credit: e.to! };
    case 'capital': {
      const who = partnerId(e.from);
      if (!who) throw new LedgerError('Choose the partner who paid the capital', 'from');
      if (!e.to) throw new LedgerError('Choose where the capital was paid', 'to');
      return { debit: e.to, credit: `capital:${who}` };
    }
  }
}

/** The reverse of accountsFor, for showing an entry in an edit form. */
export function partiesOf(kind: EntryKind, debit: string, credit: string): { from: string | null; to: string | null } {
  switch (kind) {
    case 'client':
      return { from: null, to: debit };
    case 'cost':
      return { from: credit, to: null };
    case 'fee':
      return { from: null, to: credit };
    case 'capital':
      return { from: `partner:${credit.slice(8)}`, to: debit };
    case 'transfer':
      return { from: credit, to: debit };
  }
}

export function proofState(bill: Proof, pay: Proof): ProofState {
  if (bill !== 'no' && pay !== 'no') return bill === 'part' || pay === 'part' ? 'part' : 'complete';
  const some = [bill, pay].some((p) => p === 'yes' || p === 'part');
  return some ? 'part' : 'missing';
}

/** One entry, or several identical ones added together by the database. */
export interface LedgerRow {
  month: string | null;
  kind: EntryKind;
  debit: string;
  credit: string;
  category: string | null;
  project_id: string | null;
  bill_proof: Proof;
  pay_proof: Proof;
  amount: number;
  count: number;
}

export interface MoneySummary {
  received: number;
  spent: number;
  /** Money in minus money out. Below zero means there is no profit to share. */
  result: number;
  bank: number;
  /** Above zero: WebFarm owes the partner. Below zero: the partner owes WebFarm. */
  balances: Record<string, number>;
  capital: Record<string, number>;
  months: { month: string; in: number; out: number }[];
  undated: { in: number; out: number };
  categories: { name: string; amount: number; count: number }[];
  proof: Record<ProofState, number>;
}

function nextMonth(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
}

export function summarise(rows: LedgerRow[]): MoneySummary {
  const s: MoneySummary = {
    received: 0,
    spent: 0,
    result: 0,
    bank: 0,
    balances: {},
    capital: {},
    months: [],
    undated: { in: 0, out: 0 },
    categories: [],
    proof: { complete: 0, part: 0, missing: 0 },
  };
  const months = new Map<string, { in: number; out: number }>();
  const cats = new Map<string, { amount: number; count: number }>();

  for (const r of rows) {
    for (const [account, sign] of [[r.debit, -1], [r.credit, 1]] as const) {
      if (account === 'bank') s.bank -= sign * r.amount;
      else if (account.startsWith('partner:')) {
        const id = account.slice(8);
        s.balances[id] = (s.balances[id] ?? 0) + sign * r.amount;
      } else if (account.startsWith('capital:')) {
        const id = account.slice(8);
        s.capital[id] = (s.capital[id] ?? 0) + sign * r.amount;
      }
    }

    const income = r.credit.startsWith('income:') ? r.amount : 0;
    const cost = r.debit.startsWith('cost:') ? r.amount : 0;
    if (income || cost) {
      s.received += income;
      s.spent += cost;
      let bucket = s.undated;
      if (r.month) {
        bucket = months.get(r.month) ?? { in: 0, out: 0 };
        months.set(r.month, bucket);
      }
      bucket.in += income;
      bucket.out += cost;
    }
    if (cost) {
      const name = r.debit.slice(5);
      const c = cats.get(name) ?? { amount: 0, count: 0 };
      c.amount += cost;
      c.count += r.count;
      cats.set(name, c);
    }
    s.proof[proofState(r.bill_proof, r.pay_proof)] += r.count;
  }

  s.result = s.received - s.spent;
  s.categories = [...cats].map(([name, c]) => ({ name, ...c })).sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));

  const keys = [...months.keys()].sort();
  if (keys.length) {
    for (let m = keys[0]; ; m = nextMonth(m)) {
      s.months.push({ month: m, ...(months.get(m) ?? { in: 0, out: 0 }) });
      if (m === keys[keys.length - 1]) break;
    }
  }
  return s;
}

export interface ProjectMoney {
  received: number;
  bills: number;
  /** Received minus bills, before any partner fee. */
  left: number;
  fee_bp: number;
  /** What the fee works out to today. */
  fee_due: number;
  /** What has been entered in the money log as fees so far. */
  fee_booked: number;
  /** What stays with WebFarm after bills and the fee. */
  webfarm: number;
}

export function projectMoney(projectId: string, fees: { work_bp: number; bring_bp: number }, rows: LedgerRow[]): ProjectMoney {
  let received = 0;
  let bills = 0;
  let booked = 0;
  for (const r of rows) {
    if (r.project_id !== projectId) continue;
    if (r.credit.startsWith('income:')) received += r.amount;
    else if (r.kind === 'fee') booked += r.amount;
    else if (r.debit.startsWith('cost:')) bills += r.amount;
  }
  const left = received - bills;
  const fee_bp = fees.work_bp + fees.bring_bp;
  const fee_due = left > 0 ? percentOf(left, fee_bp) : 0;
  return { received, bills, left, fee_bp, fee_due, fee_booked: booked, webfarm: left - fee_due };
}
