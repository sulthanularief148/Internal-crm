import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Check, X } from 'lucide-react';
import { ConnectButtons } from '@/components/shell/connect-buttons';
import { Door } from '@/components/shell/door';
import { PanelError } from '@/lib/fields';
import { baseUrl, mcpUrl } from '@/server/api';
import { readAsk, type Ask } from '@/server/oauth';
import { currentUser } from '@/server/session';

export const metadata: Metadata = { title: 'Connect Claude' };

const MAY = ['See everything in the panel', 'Add and change companies, tasks, projects and weekly numbers', 'Add bills and payments, with their photos', 'Write down what the partners answered'];
const NEVER = ['Delete or cancel anything', 'Change profit shares, capital or project fees', 'Make logins or publish on the website'];

export default async function ConnectPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const p = await searchParams;
  const base = baseUrl({ headers: await headers() });
  let ask: Ask;
  try {
    ask = readAsk(p, mcpUrl(base));
  } catch (err) {
    if (!(err instanceof PanelError)) throw err;
    return (
      <Door title="Claude could not be connected.">
        <p>{err.message}.</p>
        <Link href="/settings#claude" className="btn btn-main mt-6 w-full">Open Settings</Link>
      </Door>
    );
  }
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/connect?${new URLSearchParams(Object.entries(p).filter((e): e is [string, string] => typeof e[1] === 'string'))}`)}`);
  if (user.role !== 'owner') {
    return (
      <Door title="Only the owner can connect Claude.">
        <p>You are signed in as {user.name}. Ask the owner to do this from their own login.</p>
        <Link href="/" className="btn btn-main mt-6 w-full">Open the panel</Link>
      </Door>
    );
  }
  const host = new URL(ask.redirect_uri).hostname;
  return (
    <Door title="Let Claude work in this panel?">
      <h2 className="text-base">Claude can</h2>
      <ul className="mt-2 space-y-1.5">{MAY.map((t) => <li key={t} className="flex gap-2.5"><Check className="mt-0.5 h-[18px] w-[18px] flex-none text-good" />{t}</li>)}</ul>
      <h2 className="mt-5 text-base">Claude can never</h2>
      <ul className="mt-2 space-y-1.5">{NEVER.map((t) => <li key={t} className="flex gap-2.5"><X className="mt-0.5 h-[18px] w-[18px] flex-none text-bad" />{t}</li>)}</ul>
      <p className="hint mt-5">
        {host === 'localhost' || host === '127.0.0.1' || host === '[::1]' ? 'This goes to a program on this same computer. Allow it only if you just started it in Claude Code yourself.' : `You go back to ${host} after this.`} You can turn it off in Settings at any time.
      </p>
      <ConnectButtons ask={ask} />
    </Door>
  );
}
