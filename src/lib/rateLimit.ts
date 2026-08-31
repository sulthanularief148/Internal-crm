// Simple in-memory sliding-window rate limiter for auth endpoints.
// Not distributed-safe (resets per server instance), but meaningfully
// slows down brute-force attempts for a single-instance MVP launch.

const attempts = new Map<string, number[]>();

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 10;

export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const history = (attempts.get(key) || []).filter((t) => now - t < WINDOW_MS);

  if (history.length >= MAX_ATTEMPTS) {
    attempts.set(key, history);
    return true;
  }

  history.push(now);
  attempts.set(key, history);

  // Opportunistic cleanup so the map doesn't grow unbounded.
  if (attempts.size > 5000) {
    for (const [k, times] of attempts) {
      if (times.every((t) => now - t >= WINDOW_MS)) attempts.delete(k);
    }
  }

  return false;
}

export function clientKeyFromRequest(req: Request, extra = ''): string {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';
  return `${ip}:${extra}`;
}
