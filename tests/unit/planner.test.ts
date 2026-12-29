import { describe, expect, it } from 'vitest';
import { planProject } from '@/lib/planner';

const partners = [
  { id: 'asha', share_bp: 4000 },
  { id: 'bilal', share_bp: 2500 },
  { id: 'chitra', share_bp: 2000 },
  { id: 'dev', share_bp: 1000 },
  { id: 'esha', share_bp: 500 },
];

describe('planProject', () => {
  it('pays bills, then fees, then old losses, then partners', () => {
    const p = planProject({ price: 10_000_000, bills: 1_000_000, work_bp: 3000, bring_bp: 1000, loss: 3_000_000, partners });
    expect(p.left).toBe(9_000_000);
    expect(p.work_fee).toBe(2_700_000);
    expect(p.bring_fee).toBe(900_000);
    expect(p.after_fees).toBe(5_400_000);
    expect(p.loss_covered).toBe(3_000_000);
    expect(p.to_share).toBe(2_400_000);
    expect(p.splits.map((s) => s.amount)).toEqual([960_000, 600_000, 480_000, 240_000, 120_000]);
  });

  it('shares nothing until the loss is covered', () => {
    const p = planProject({ price: 2_000_000, bills: 0, work_bp: 2000, bring_bp: 1000, loss: 9_000_000, partners });
    expect(p.loss_covered).toBe(1_400_000);
    expect(p.loss_left).toBe(7_600_000);
    expect(p.to_share).toBe(0);
    expect(p.splits.every((s) => s.amount === 0)).toBe(true);
  });

  it('never pays a fee on a project that loses money', () => {
    const p = planProject({ price: 100, bills: 500, work_bp: 3000, bring_bp: 500, loss: 0, partners });
    expect(p.left).toBe(-400);
    expect(p.work_fee).toBe(0);
    expect(p.bring_fee).toBe(0);
    expect(p.to_share).toBe(0);
  });

  it('every rupee of the price is accounted for', () => {
    for (const price of [1, 333, 98_765, 1_234_567, 7_777_777]) {
      const p = planProject({ price, bills: Math.floor(price / 7), work_bp: 2750, bring_bp: 750, loss: 12_345, partners });
      const shared = p.splits.reduce((a, s) => a + s.amount, 0);
      expect(p.bills + p.work_fee + p.bring_fee + p.loss_covered + shared).toBe(price);
    }
  });
});
