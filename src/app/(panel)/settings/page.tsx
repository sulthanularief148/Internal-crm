import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import type { ReactNode } from 'react';
import { Download } from 'lucide-react';
import { Page } from '@/components/shell/page';
import { ChangePassword, Disconnect, ImportFile, ImportSwitch, Install, Invite, LoginTools, MakeKey, MyName, SignOutOthers, ThemePicker, WhoAmI } from '@/components/settings/tools';
import { CopyText } from '@/components/subscriber-tools';
import { EditTargets } from '@/components/weekly/week-tools';
import { agoLabel } from '@/lib/dates';
import { chosenTheme } from '@/lib/theme';
import { plural, sentence } from '@/lib/words';
import { baseUrl, mcpUrl } from '@/server/api';
import { importState, rowCounts } from '@/server/importer';
import { listKeys } from '@/server/keys';
import { listPartners } from '@/server/partners';
import { withUser } from '@/server/session';
import { readTargets } from '@/server/settings';
import { listUsers, type LoginRow } from '@/server/users';

export const metadata: Metadata = { title: 'Settings' };

const STATE: Record<LoginRow['state'], [string, string]> = {
  ready: ['chip-good', 'Can sign in'],
  invited: ['chip-warn', 'Link sent'],
  expired: ['chip-warn', 'Link too old'],
  off: ['', 'Turned off'],
};

const LISTS = [['money', 'Money log'], ['companies', 'Companies'], ['enquiries', 'Enquiries'], ['subscribers', 'Subscribers']] as const;
const ROWS = [['partners', 'Partners'], ['entries', 'Money entries'], ['files', 'Receipts'], ['projects', 'Projects'], ['decisions', 'Partner questions'], ['leads', 'Companies'], ['tasks', 'Tasks'], ['weeks', 'Weeks']] as const;

function Setting({ id, title, text, children }: { id?: string; title: string; text?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-6 grid-cols-1 gap-x-12 gap-y-4 border-t border-line py-9 first:border-t-0 first:pt-1 lg:grid-cols-[16rem_minmax(0,42rem)]">
      <div>
        <h2>{title}</h2>
        {text && <p className="mt-1.5 max-w-[46ch] text-sm text-faint">{text}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default async function SettingsPage() {
  const address = mcpUrl(baseUrl({ headers: await headers() }));
  const [user, [logins, keys, targets, old, rows, partners]] = await withUser(() => Promise.all([listUsers(), listKeys(), readTargets(), importState(), rowCounts(), listPartners()]));
  const theme = chosenTheme((await cookies()).get('wf_theme')?.value);
  const owner = user.role === 'owner';
  const working = logins.filter((l) => l.state === 'ready');
  const claude = keys.length > 0;
  const people = working.length === 1 ? 'Only you can sign in' : `${sentence(plural(working.length, 'person', 'people'))} can sign in`;
  const free = partners.filter((p) => p.active && !logins.some((l) => l.partner_id === p.id)).map((p) => ({ id: p.id, name: p.name }));
  const me = partners.find((p) => p.id === user.partner_id);

  return (
    <Page before="Settings" title={owner ? `${people}, and Claude is ${claude ? 'connected' : 'not connected yet'}.` : `You are signed in as ${user.name}.`}>
      <Setting title="You" text={me ? <>{user.email}<br />Partner {me.name}</> : user.email}>
        <div className="space-y-6">
          {owner && !me && free.length > 0 && <WhoAmI partners={free} />}
          {owner && <MyName name={user.name} />}
          <ThemePicker now={theme ?? 'auto'} />
          <div className="flex flex-wrap gap-2"><ChangePassword /><SignOutOthers /></div>
        </div>
      </Setting>

      <Setting title="On your phone" text="The panel can sit on the home screen and open like an app.">
        <Install />
      </Setting>

      {owner && (
        <Setting id="logins" title="Logins" text="Each partner signs in with their own email. They can look at everything and change nothing.">
          <ul className="board rows">
            {logins.map((l) => {
              const [tone, label] = STATE[l.state];
              const partner = partners.find((p) => p.id === l.partner_id);
              return (
                <li key={l.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3">
                  <span className="min-w-0 flex-1 basis-52">
                    <span className="flex flex-wrap items-center gap-2"><b className="truncate">{l.name}</b><span className={`chip ${tone}`}>{label}</span><span className={`chip ${l.role === 'owner' ? 'chip-violet' : ''}`}>{l.role === 'owner' ? 'Can change everything' : 'Can only look'}</span></span>
                    <span className="block truncate text-[0.8125rem] text-faint">
                      {[l.email, partner && partner.name !== l.name ? `partner ${partner.name}` : '', l.id === user.id ? 'this is you' : l.last_seen_at ? `last here ${agoLabel(l.last_seen_at)}` : ''].filter(Boolean).join(', ')}
                    </span>
                  </span>
                  {l.id !== user.id && <span className="-mr-2 flex flex-none"><LoginTools id={l.id} name={l.name} on={l.state !== 'off'} /></span>}
                </li>
              );
            })}
          </ul>
          <div className="mt-4">
            {free.length ? <Invite partners={free} /> : <p className="text-sm text-faint">{partners.length ? 'Every partner has a login.' : <>Add the partners first, on the page <Link href="/partners" className="link">Partners</Link>.</>}</p>}
          </div>
        </Setting>
      )}

      {owner && (
        <Setting id="claude" title="Claude" text="Tell Claude what happened in a chat, and it writes it into the panel for you.">
          {claude && (
            <ul className="board rows mb-7">
              {keys.map((k) => (
                <li key={k.id} className="flex items-center gap-3 py-2.5 pl-4 pr-2">
                  <span className="min-w-0 flex-1">
                    <b className="block truncate">{k.name}</b>
                    <span className="block text-[0.8125rem] text-faint">{k.kind === 'key' ? `Key ending in ${k.hint}` : 'Connected by signing in'}, {k.last_used_at ? `last used ${agoLabel(k.last_used_at)}` : 'not used yet'}</span>
                  </span>
                  <Disconnect id={k.id} name={k.name} />
                </li>
              ))}
            </ul>
          )}
          <h3>{claude ? 'Connect it somewhere else' : 'Connect it once'}</h3>
          <ol className="mt-3 space-y-4">
            <li className="flex gap-3">
              <span className="num mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-violet-soft text-[0.8125rem] font-semibold text-violet-text">1</span>
              <span className="min-w-0 flex-1">
                Copy this address.
                <span className="mt-2 flex flex-wrap items-center gap-2"><code className="min-w-0 break-all rounded-xl bg-soft px-3.5 py-2.5 font-sans text-sm text-text">{address}</code><CopyText label="Copy" text={address} done="Address copied" className="btn btn-sm" /></span>
              </span>
            </li>
            <li className="flex gap-3">
              <span className="num mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-violet-soft text-[0.8125rem] font-semibold text-violet-text">2</span>
              <span>Open <a href="https://claude.ai/customize/connectors" target="_blank" rel="noopener" className="link">Connectors in Claude</a>, press <b>Add custom connector</b>, call it WebFarm and paste the address.</span>
            </li>
            <li className="flex gap-3">
              <span className="num mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-violet-soft text-[0.8125rem] font-semibold text-violet-text">3</span>
              <span>Press <b>Connect</b>. This panel opens and asks you to allow it.</span>
            </li>
          </ol>
          <p className="mt-5 text-sm">Claude can read everything and add to it. It can never delete, change profit shares, make logins or publish on the website.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-faint"><span>For a program that cannot sign in by itself:</span><MakeKey /></div>
        </Setting>
      )}

      {owner && (
        <Setting title="Weekly targets" text={<>What the team should reach every week. <Link href="/weekly" className="link">Weekly numbers</Link> measures against these.</>}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-text">{plural(targets.touches, 'contact')}, {plural(targets.conversations, 'conversation')}, {plural(targets.meetings, 'meeting')} and {plural(targets.proposals, 'proposal')}</p>
            <EditTargets targets={targets} />
          </div>
        </Setting>
      )}

      <Setting title="Downloads" text="Open these in Excel or Google Sheets, or hand them to the accountant.">
        <div className="flex flex-wrap gap-2">{LISTS.map(([k, name]) => <a download key={k} href={`/export/${k}`} className="btn"><Download /> {name}</a>)}</div>
        {owner && <p className="mt-5 text-sm">A <a download href="/export/backup" className="link">full backup</a> holds everything in one file, without passwords and without the photos themselves.</p>}
      </Setting>

      {owner && (
        <Setting id="records" title="Records from the old sheets" text={old.open ? 'A prepared file adds what is missing. It never changes or doubles what is already here.' : `Closed ${agoLabel(old.closed_at!)}. The panel is the main record now.`}>
          <dl className="mb-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
            {ROWS.map(([k, name]) => <div key={k}><dt className="text-[0.8125rem] text-faint">{name}</dt><dd className="num font-head text-xl font-semibold text-text">{(rows[k] ?? 0).toLocaleString('en-IN')}</dd></div>)}
          </dl>
          {old.open && <ImportFile />}
          <div className="mt-6"><ImportSwitch open={old.open} /></div>
        </Setting>
      )}
    </Page>
  );
}
