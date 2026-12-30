/**
 * Phone numbers and web addresses are written in many ways. These keep the
 * part that stays the same, so that a number copied from a missed call, or a
 * link copied from the browser, finds its company.
 */

/** The last eight digits of a phone number, or null when the text is not one. */
export function phoneTail(text: string): string | null {
  const digits = text.replace(/[\s()+.-]/g, '');
  return /^\d{8,15}$/.test(digits) ? digits.slice(-8) : null;
}

/** Sites where many businesses have a page: the address does not name one company. */
const SHARED = /(^|\.)(facebook|instagram|linkedin|youtube|google|indiamart|justdial|tradeindia|sulekha|linktr|wa)\.[a-z.]+$/;

/** "https://www.example.com/contact" and "example.com" both give "example.com". */
export function siteName(text: string): string | null {
  const host = text.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0];
  return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(host) && !SHARED.test(host) ? host : null;
}
