import { describe, expect, it } from 'vitest';
import { accountsFor, projectMoney, proofState, summarise, type LedgerRow } from '@/lib/ledger';

const row = (r: Partial<LedgerRow>): LedgerRow => ({
  month: '2026-01',
  kind: 'cost',
  debit: 'cost:Software',
  credit: 'partner:asha',
  category: null,
  project_id: null,
  bill_proof: 'no',
  pay_proof: 'no',
  amount: 0,
  count: 1,
  ...r,
});

describe('accountsFor', () => {
  it('records client money against whoever received it', () => {
    expect(accountsFor({ kind: 'client', to: 'partner:asha', project_id: 'p1' })).toEqual({ debit: 'partner:asha', credit: 'income:p1' });
    expect(accountsFor({ kind: 'client', to: 'bank', project_id: null })).toEqual({ debit: 'bank', credit: 'income:other' });
  });

  it('records a bill against whoever paid it', () => {
    expect(accountsFor({ kind: 'cost', from: 'partner:bilal', category: 'Domains' })).toEqual({ debit: 'cost:Domains', credit: 'partner:bilal' });
  });

  it('records money passed between people', () => {
    expect(accountsFor({ kind: 'transfer', from: 'partner:asha', to: 'partner:bilal' })).toEqual({ debit: 'partner:bilal', credit: 'partner:asha' });
    expect(accountsFor({ kind: 'transfer', from: 'bank', to: 'partner:asha' })).toEqual({ debit: 'partner:asha', credit: 'bank' });
  });

  it('records a project fee as owed to the partner', () => {
    expect(accountsFor({ kind: 'fee', to: 'partner:asha', project_id: 'p1' })).toEqual({ debit: 'cost:Partner project fees', credit: 'partner:asha' });
  });

  it('keeps capital apart from money lent', () => {
    expect(accountsFor({ kind: 'capital', from: 'partner:asha', to: 'bank' })).toEqual({ debit: 'bank', credit: 'capital:asha' });
  });

  it('refuses entries that make no sense', () => {
    expect(() => accountsFor({ kind: 'transfer', from: 'partner:asha', to: 'partner:asha' })).toThrow(/same/);
    expect(() => accountsFor({ kind: 'cost', from: null, category: 'Domains' })).toThrow(/paid/);
    expect(() => accountsFor({ kind: 'cost', from: 'partner:asha', category: '' })).toThrow(/category/);
    expect(() => accountsFor({ kind: 'client', to: null })).toThrow(/received/);
    expect(() => accountsFor({ kind: 'fee', to: 'bank' })).toThrow(/partner/);
    expect(() => accountsFor({ kind: 'capital', from: 'bank', to: 'bank' })).toThrow(/partner/);
  });
});

describe('proofState', () => {
  it('is complete only when nothing is missing', () => {
    expect(proofState('yes', 'yes')).toBe('complete');
    expect(proofState('yes', 'na')).toBe('complete');
    expect(proofState('na', 'na')).toBe('complete');
  });

  it('is part when there is some proof', () => {
    expect(proofState('part', 'na')).toBe('part');
    expect(proofState('part', 'yes')).toBe('part');
    expect(proofState('yes', 'no')).toBe('part');
    expect(proofState('no', 'yes')).toBe('part');
    expect(proofState('part', 'no')).toBe('part');
  });

  it('is missing when there is none', () => {
    expect(proofState('no', 'no')).toBe('missing');
    expect(proofState('no', 'na')).toBe('missing');
    expect(proofState('na', 'no')).toBe('missing');
  });
});

describe('summarise', () => {
  // Made-up figures: Asha keeps the client money, Bilal lends 6,000 to Asha,
  // Asha pays 4,000 of bills, and earns a 900 fee.
  const rows: LedgerRow[] = [
    row({ month: '2026-01', kind: 'client', debit: 'partner:asha', credit: 'income:p1', amount: 500_000, project_id: 'p1', bill_proof: 'yes', pay_proof: 'yes' }),
    row({ month: '2026-01', kind: 'transfer', debit: 'partner:asha', credit: 'partner:bilal', amount: 600_000, bill_proof: 'na', pay_proof: 'no' }),
    row({ month: '2026-02', kind: 'cost', debit: 'cost:Domains', credit: 'partner:asha', category: 'Domains', amount: 100_000, project_id: 'p1', bill_proof: 'yes', pay_proof: 'no' }),
    row({ month: null, kind: 'cost', debit: 'cost:Software', credit: 'partner:asha', category: 'Software', amount: 300_000 }),
    row({ month: '2026-02', kind: 'fee', debit: 'cost:Partner project fees', credit: 'partner:asha', category: 'Partner project fees', amount: 90_000, project_id: 'p1', bill_proof: 'part', pay_proof: 'na' }),
  ];
  const s = summarise(rows);

  it('adds up money in, money out and the result', () => {
    expect(s.received).toBe(500_000);
    expect(s.spent).toBe(490_000);
    expect(s.result).toBe(10_000);
  });

  it('works out who owes whom', () => {
    // Asha: paid 3,000 + 1,000 + earned 900 - kept 5,000 - got 6,000.
    expect(s.balances.asha).toBe(-610_000);
    expect(s.balances.bilal).toBe(600_000);
    expect(s.bank).toBe(0);
  });

  it('always balances: what is owed equals what came in minus what went out', () => {
    const owed = Object.values(s.balances).reduce((a, b) => a + b, 0) + Object.values(s.capital).reduce((a, b) => a + b, 0);
    expect(owed).toBe(s.bank - s.result);
  });

  it('groups by month and keeps undated entries apart', () => {
    expect(s.months).toEqual([
      { month: '2026-01', in: 500_000, out: 0 },
      { month: '2026-02', in: 0, out: 190_000 },
    ]);
    expect(s.undated).toEqual({ in: 0, out: 300_000 });
  });

  it('groups spending by category, largest first', () => {
    expect(s.categories).toEqual([
      { name: 'Software', amount: 300_000, count: 1 },
      { name: 'Domains', amount: 100_000, count: 1 },
      { name: 'Partner project fees', amount: 90_000, count: 1 },
    ]);
  });

  it('counts proof', () => {
    expect(s.proof).toEqual({ complete: 1, part: 2, missing: 2 });
  });

  it('is empty when there is nothing', () => {
    const none = summarise([]);
    expect(none.received).toBe(0);
    expect(none.months).toEqual([]);
    expect(none.proof).toEqual({ complete: 0, part: 0, missing: 0 });
  });

  it('fills the months between the first and the last', () => {
    const gap = summarise([
      row({ month: '2025-11', kind: 'client', debit: 'bank', credit: 'income:p1', amount: 100 }),
      row({ month: '2026-02', kind: 'cost', debit: 'cost:X', credit: 'bank', category: 'X', amount: 40 }),
    ]);
    expect(gap.months.map((m) => m.month)).toEqual(['2025-11', '2025-12', '2026-01', '2026-02']);
    expect(gap.bank).toBe(60);
  });
});

describe('projectMoney', () => {
  const rows: LedgerRow[] = [
    row({ kind: 'client', debit: 'partner:asha', credit: 'income:p1', project_id: 'p1', amount: 2_000_000 }),
    row({ kind: 'cost', debit: 'cost:Hosting', credit: 'partner:asha', category: 'Hosting', project_id: 'p1', amount: 345_679 }),
    row({ kind: 'fee', debit: 'cost:Partner project fees', credit: 'partner:asha', category: 'Partner project fees', project_id: 'p1', amount: 496_296 }),
    row({ kind: 'client', debit: 'bank', credit: 'income:p2', project_id: 'p2', amount: 999 }),
  ];

  it('takes the fee on what is left after the bills', () => {
    expect(projectMoney('p1', { work_bp: 2000, bring_bp: 1000 }, rows)).toEqual({
      received: 2_000_000,
      bills: 345_679,
      left: 1_654_321,
      fee_bp: 3000,
      fee_due: 496_296,
      fee_booked: 496_296,
      webfarm: 1_158_025,
    });
  });

  it('has no fee when the bills are higher than the money received', () => {
    const m = projectMoney('p3', { work_bp: 2000, bring_bp: 1000 }, [
      row({ kind: 'cost', debit: 'cost:Hosting', credit: 'bank', project_id: 'p3', category: 'Hosting', amount: 100 }),
    ]);
    expect(m.fee_due).toBe(0);
    expect(m.webfarm).toBe(-100);
  });
});
