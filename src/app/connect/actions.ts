'use server';

import { headers } from 'next/headers';
import type { Result } from '@/lib/result';
import { act } from '@/server/act';
import { baseUrl, mcpUrl } from '@/server/api';
import { allow, backToClaude, readAsk, type Ask } from '@/server/oauth';

/** The owner's yes or no. The request is checked again, because the browser could have changed it. */
export async function answerClaude(given: Ask, yes: boolean): Promise<Result> {
  return act(async (actor) => {
    const base = baseUrl({ headers: await headers() });
    const ask = readAsk({ ...given, state: given.state ?? undefined, resource: given.resource ?? undefined, response_type: 'code', code_challenge_method: 'S256' }, mcpUrl(base));
    return { data: backToClaude(ask, base, yes ? { code: await allow(actor, ask) } : { error: 'access_denied' }) };
  });
}
