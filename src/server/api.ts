import 'server-only';
import { PanelError } from '@/lib/fields';
import type { Actor } from './actor';
import { actorForKey } from './keys';

/** The address people and Claude reach the panel at, taken from the request. */
export function baseUrl(req: { headers: Headers; url?: string }): string {
  const url = req.url ? new URL(req.url) : null;
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? url?.host ?? 'localhost';
  const proto = req.headers.get('x-forwarded-proto')?.split(',')[0] ?? url?.protocol.replace(':', '') ?? 'https';
  return `${proto}://${host}`;
}

export const mcpUrl = (base: string) => `${base}/api/mcp`;

/** The key from "Authorization: Bearer ..." or "x-api-key: ...". */
export function keyFrom(req: Request): string | null {
  const auth = req.headers.get('authorization');
  if (auth?.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim();
  return req.headers.get('x-api-key');
}

export function actorFor(req: Request): Promise<Actor | null> {
  return actorForKey(keyFrom(req));
}

const PRIVATE = { 'Cache-Control': 'private, no-store' };

export const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: PRIVATE });

/** Runs one request from a program and turns problems into plain answers. */
export async function serve(work: () => Promise<unknown>): Promise<Response> {
  try {
    return answer(await work());
  } catch (err) {
    if (err instanceof PanelError) return answer({ error: err.message, ...(err.fields ? { fields: err.fields } : {}) }, err.status);
    console.error('Panel API failed:', err);
    return answer({ error: 'The panel had a problem. Nothing was saved. Try again in a minute' }, 500);
  }
}

/** Reads at most a few megabytes, and says so when there is more. */
export async function readBody(req: Request, max: number): Promise<Buffer> {
  if (Number(req.headers.get('content-length') ?? 0) > max) throw new PanelError(`That is larger than ${Math.floor(max / 1024 / 1024)} MB`, 413);
  const parts: Uint8Array[] = [];
  let size = 0;
  const reader = req.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      throw new PanelError(`That is larger than ${Math.floor(max / 1024 / 1024)} MB`, 413);
    }
    parts.push(value);
  }
  return Buffer.concat(parts);
}
