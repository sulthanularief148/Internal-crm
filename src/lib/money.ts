/**
 * Money is always a whole number of paise. Nothing in the panel adds up
 * rupees as decimals, so totals can never drift by a paisa.
 */

/** ₹10,00,00,00,000: far above anything real, far below unsafe integers. */
const MAX_PAISE = 1_000_000_000_000;

/** Reads "24,680", "₹2,345.60" or "Rs 500". Returns null when it is unclear. */
export function toPaise(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null;
  let text: string;
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return null;
    // 0.1 + 0.2 should read as 0.30, but 1.239 is a mistake, not a rounding error.
    const rounded = Math.round(input * 100) / 100;
    if (Math.abs(rounded - input) > 1e-6) return null;
    text = rounded.toFixed(2);
  } else {
    text = input;
  }
  const clean = text.trim().replace(/^(₹|rs\.?|inr)\s*/i, '').replace(/,/g, '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const [whole, part = ''] = clean.split('.');
  const paise = Number(whole) * 100 + Number(part.padEnd(2, '0'));
  return Number.isSafeInteger(paise) && paise <= MAX_PAISE ? paise : null;
}

const MINUS = '\u2212';
const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

export function rupees(paise: number, opts: { paise?: 'auto' | 'always' } = {}): string {
  const abs = Math.abs(Math.round(paise));
  const rest = abs % 100;
  const showRest = opts.paise === 'always' || rest !== 0;
  const text = `₹${whole.format(Math.floor(abs / 100))}${showRest ? `.${String(rest).padStart(2, '0')}` : ''}`;
  return paise < 0 && abs !== 0 ? MINUS + text : text;
}

/** Plain digits for form inputs and spreadsheets: 3456.79 */
export function plainRupees(paise: number): string {
  const abs = Math.abs(Math.round(paise));
  const rest = abs % 100;
  return `${paise < 0 ? '-' : ''}${Math.floor(abs / 100)}${rest ? `.${String(rest).padStart(2, '0')}` : ''}`;
}

/** Short form for chart axes: ₹12.5K, ₹1.5L, ₹2.5Cr */
export function compactRupees(paise: number): string {
  const r = Math.abs(paise) / 100;
  const cut = (n: number) => String(Math.round(n * 10) / 10);
  const text =
    r >= 1e7 ? `${cut(r / 1e7)}Cr` : r >= 1e5 ? `${cut(r / 1e5)}L` : r >= 1e3 ? `${cut(r / 1e3)}K` : String(Math.round(r));
  return `${paise < 0 && r !== 0 ? MINUS : ''}₹${text}`;
}

/** Percentages are kept in hundredths of a percent: 45% is 4500. */
export function toBasisPoints(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null;
  const clean = String(input).trim().replace(/%$/, '').trim();
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(clean)) return null;
  const bp = Math.round(Number(clean) * 100);
  return bp <= 10_000 ? bp : null;
}

export function percentLabel(bp: number): string {
  return `${Number((bp / 100).toFixed(2))}%`;
}

export function percentOf(paise: number, bp: number): number {
  return Math.round((paise * bp) / 10_000);
}

/**
 * Splits an amount by shares so the parts add up to exactly the whole. The odd
 * paise go to the largest remainders, and to the larger share when those tie.
 */
export function splitByShares(paise: number, shares: number[]): number[] {
  const total = shares.reduce((a, b) => a + b, 0);
  if (paise <= 0 || total <= 0) return shares.map(() => 0);
  const exact = shares.map((s) => (paise * s) / total);
  const parts = exact.map(Math.floor);
  let left = paise - parts.reduce((a, b) => a + b, 0);
  const order = exact
    .map((e, i) => ({ i, rest: e - Math.floor(e) }))
    .sort((a, b) => b.rest - a.rest || shares[b.i] - shares[a.i] || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    parts[i] += 1;
    left -= 1;
  }
  return parts;
}
