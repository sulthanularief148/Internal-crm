import { percentOf, splitByShares } from './money';

export interface PlanInput {
  price: number;
  bills: number;
  /** Fee for the partner who does the work, in hundredths of a percent. */
  work_bp: number;
  /** Fee for the partner who brought the client. */
  bring_bp: number;
  /** Earlier losses that must be covered before anyone is paid a share. */
  loss: number;
  partners: { id: string; share_bp: number }[];
}

export interface Plan {
  price: number;
  bills: number;
  left: number;
  work_fee: number;
  bring_fee: number;
  after_fees: number;
  loss_covered: number;
  loss_left: number;
  to_share: number;
  splits: { id: string; share_bp: number; amount: number }[];
}

/** Where the money from one project goes: bills, fees, old losses, then partners. */
export function planProject(i: PlanInput): Plan {
  const left = i.price - i.bills;
  const base = Math.max(0, left);
  const work_fee = percentOf(base, i.work_bp);
  const bring_fee = Math.min(percentOf(base, i.bring_bp), base - work_fee);
  const after_fees = left - work_fee - bring_fee;
  const loss_covered = Math.max(0, Math.min(after_fees, i.loss));
  const to_share = Math.max(0, after_fees - loss_covered);
  const amounts = splitByShares(to_share, i.partners.map((p) => p.share_bp));
  return {
    price: i.price,
    bills: i.bills,
    left,
    work_fee,
    bring_fee,
    after_fees,
    loss_covered,
    loss_left: Math.max(0, i.loss - loss_covered),
    to_share,
    splits: i.partners.map((p, n) => ({ id: p.id, share_bp: p.share_bp, amount: amounts[n] })),
  };
}
