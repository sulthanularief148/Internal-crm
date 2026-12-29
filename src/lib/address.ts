export type Query = Record<string, string | string[] | undefined>;

/** The first value of a filter in the page address. */
export const first = (q: Query, k: string): string => {
  const v = q[k];
  return (Array.isArray(v) ? v[0] : v) ?? '';
};

/** The same page with some filters changed. */
export function withQuery(path: string, q: Query, patch: Record<string, string | number | null>): string {
  const next = new URLSearchParams();
  for (const k of Object.keys(q)) if (first(q, k)) next.set(k, first(q, k));
  for (const [k, v] of Object.entries(patch)) if (v === null || v === '') next.delete(k);
    else next.set(k, String(v));
  return next.size ? `${path}?${next}` : path;
}

/** How many rows to show, from the address, within reason. */
export function shown(q: Query, step: number, max = 500): number {
  const n = Math.floor(Number(first(q, 'show')));
  return Number.isFinite(n) && n > step ? Math.min(n, max) : step;
}

/**
 * Where to go after signing in. The address comes from a link that anyone can
 * write, and browsers drop tabs and line breaks from it, so only plain
 * characters after a single slash are taken.
 */
export function insidePath(next: unknown): string {
  if (typeof next !== 'string' || !/^\/(?![/\\])[\x21-\x7e]*$/.test(next)) return '/';
  const u = new URL(next, 'https://panel.invalid');
  const path = u.pathname + u.search + u.hash;
  return u.host === 'panel.invalid' && !path.startsWith('//') ? path : '/';
}
