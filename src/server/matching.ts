import 'server-only';
import { phoneTail, siteName } from '@/lib/lookup';
import { toPaise } from '@/lib/money';
import { like, type Param } from './db';

/** A phone column with only its digits. The "/" between two numbers stays, so they never read as one. */
export const digitsOf = (column: string) => ['.', ')', '(', '+', '-', ' '].reduce((sql, sign) => `REPLACE(${sql}, '${sign}', '')`, column);

/**
 * A search the way people type it: every word has to be in one of the
 * columns, or be the amount. A whole phone number or web address is also
 * found however it was written down. Null when there is nothing to look for.
 */
export function matching(text: string | null | undefined, columns: string[], also: { phone?: string; website?: string; amount?: string } = {}): { sql: string; params: Param[] } | null {
  const whole = (text ?? '').trim();
  const words = whole.split(/\s+/).filter(Boolean).slice(0, 6);
  if (!words.length) return null;
  const params: Param[] = [];
  const ways = [
    words.map((word) => {
      const tests = columns.map((c) => `${c} LIKE ?`);
      params.push(...columns.map(() => like(word)));
      const paise = also.amount ? toPaise(word) : null;
      if (paise !== null) {
        tests.push(`${also.amount} = ?`);
        params.push(paise);
      }
      return `(${tests.join(' OR ')})`;
    }).join(' AND '),
  ];
  const tail = also.phone ? phoneTail(whole) : null;
  if (tail) {
    ways.push(`${digitsOf(also.phone!)} LIKE ?`);
    params.push(like(tail));
  }
  const site = also.website ? siteName(whole) : null;
  if (site) {
    ways.push(`${also.website} LIKE ?`);
    params.push(like(site));
  }
  return { sql: `(${ways.join(' OR ')})`, params };
}
