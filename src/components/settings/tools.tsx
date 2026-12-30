'use client';

import { KeyRound, Lock, LogOut, MessageCircle, MonitorSmartphone, Moon, Power, Smartphone, Sun, Upload, UserPlus } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore, useTransition } from 'react';
import { changePassword, createKey, importRecords, inviteUser, renewInvite, revokeKey, saveMyName, saveWhoIAm, setImportOpen, setTheme, setUserActive, signOutOthers } from '@/app/actions';
import { Password } from '@/components/shell/door-forms';
import { CopyText } from '@/components/subscriber-tools';
import { ConfirmButton, useRun } from '@/components/ui/confirm';
import { Drawer, DrawerButton } from '@/components/ui/drawer';
import { ActionForm, Choose, Foot, Submit, Text, useFormState } from '@/components/ui/form';

// ── You ─────────────────────────────────────────────────────────

export function MyName({ name }: { name: string }) {
  return (
    <ActionForm action={saveMyName} className="flex flex-wrap items-end gap-2">
      <div className="min-w-0 flex-1 basis-60"><Text name="name" label="Your name" defaultValue={name} autoComplete="name" /></div>
      <Submit className="btn">Save</Submit>
    </ActionForm>
  );
}

/** Asked once, because the owner's first login does not say which partner it belongs to. */
export function WhoAmI({ partners }: { partners: { id: string; name: string }[] }) {
  const [pending, go] = useRun();
  return (
    <section className="board p-4 sm:p-5" aria-labelledby="who-am-i">
      <h2 id="who-am-i">Which partner are you?</h2>
      <p className="mt-1.5 max-w-[62ch]">The panel then fills in your name when you add a bill, and you can answer the partners&rsquo; questions yourself.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {partners.map((p) => <button key={p.id} type="button" className="btn" disabled={pending} onClick={() => go(() => saveWhoIAm(p.id))}>{p.name}</button>)}
      </div>
    </section>
  );
}

export function ChangePassword() {
  return (
    <DrawerButton label="Change password" icon={<Lock />} title="Change your password">
      {(close) => (
        <ActionForm action={changePassword} onDone={close} className="space-y-4">
          <Password name="current" label="Password you use now" auto="current-password" />
          <Password name="next" label="New password" auto="new-password" hint="10 letters or more. A short sentence works well." />
          <Password name="again" label="Type the new one again" auto="new-password" />
          <Foot><Submit>Change password</Submit></Foot>
        </ActionForm>
      )}
    </DrawerButton>
  );
}

export function SignOutOthers() {
  return (
    <ConfirmButton
      label="Sign out other devices" icon={<LogOut />} className="btn" danger={false} title="Sign out your other devices?" yes="Sign them out"
      text="Use this when a phone or computer with your login is lost. You stay signed in here." run={() => signOutOthers()}
    />
  );
}

const THEMES = [{ value: 'auto', label: 'Same as this device', icon: MonitorSmartphone }, { value: 'light', label: 'Light', icon: Sun }, { value: 'dark', label: 'Dark', icon: Moon }] as const;

export function ThemePicker({ now }: { now: 'auto' | 'light' | 'dark' }) {
  const [theme, setLocal] = useState(now);
  const [, start] = useTransition();
  return (
    <fieldset>
      <legend className="label">Colours</legend>
      <div className="flex flex-wrap gap-2">
        {THEMES.map(({ value, label, icon: Icon }) => (
          <label key={value} className="pick">
            <input
              type="radio" name="theme" checked={theme === value}
              onChange={() => {
                setLocal(value);
                // Shows at once, and the server remembers it for the next visit.
                if (value === 'auto') document.documentElement.removeAttribute('data-theme');
                else document.documentElement.setAttribute('data-theme', value);
                start(() => setTheme(value));
              }}
            />
            <Icon strokeWidth={1.9} /> {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// ── On the phone ────────────────────────────────────────────────

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

const standalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const watch = (fn: () => void) => {
  const m = window.matchMedia('(display-mode: standalone)');
  m.addEventListener('change', fn);
  return () => m.removeEventListener('change', fn);
};

/** Offers the browser's own "install" where there is one, and says how where there is not. */
export function Install() {
  const [offer, setOffer] = useState<InstallEvent | null>(null);
  const installed = useSyncExternalStore(watch, standalone, () => false);
  useEffect(() => {
    const keep = (e: Event) => {
      e.preventDefault();
      setOffer(e as InstallEvent);
    };
    window.addEventListener('beforeinstallprompt', keep);
    return () => window.removeEventListener('beforeinstallprompt', keep);
  }, []);
  if (installed) return <p>You have it on this device. Hold its icon for shortcuts to add a bill, log a call or make a task.</p>;
  return (
    <div className="space-y-4">
      {offer ? (
        <button type="button" className="btn btn-main" onClick={() => void offer.prompt().then(() => offer.userChoice).then(() => setOffer(null))}><Smartphone /> Install WebFarm</button>
      ) : (
        <p>Open this page in Chrome on the phone, press the three dots, then <b>Add to Home screen</b>. On an iPhone use Safari&apos;s share button.</p>
      )}
      <p>After that, a payment screenshot takes two taps: press <b>Share</b> on it and choose <b>WebFarm</b>.</p>
    </div>
  );
}

// ── Logins ──────────────────────────────────────────────────────

function LinkReady({ name, token }: { name: string; token: string }) {
  const link = `${window.location.origin}/invite/${token}`;
  const text = `Your WebFarm login is ready. Open this link and choose a password. It works once, for 7 days.\n${link}`;
  return (
    <div className="space-y-4">
      <p>Send this link to <b>{name}</b>. They choose their own password with it. It works once, for 7 days, and it is not shown again.</p>
      <p className="break-all rounded-xl bg-soft p-3.5 text-sm text-text">{link}</p>
      <div className="flex flex-wrap gap-2">
        <a className="btn btn-main" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><MessageCircle /> Send on WhatsApp</a>
        <CopyText label="Copy the link" text={link} done="Link copied" />
      </div>
    </div>
  );
}

export function Invite({ partners }: { partners: { id: string; name: string }[] }) {
  const [made, setMade] = useState<{ name: string; token: string } | null>(null);
  const [who, setWho] = useState(partners[0]?.id ?? '');
  return (
    <DrawerButton label="Make a login" icon={<UserPlus />} title={made ? 'The login is ready' : 'Make a login'} className="btn" onClosed={() => setMade(null)}>
      {() => made ? <LinkReady {...made} /> : (
        <InviteForm partners={partners} who={who} setWho={setWho} done={setMade} />
      )}
    </DrawerButton>
  );
}

function InviteForm({ partners, who, setWho, done }: { partners: { id: string; name: string }[]; who: string; setWho: (v: string) => void; done: (m: { name: string; token: string }) => void }) {
  const [name, setName] = useState('');
  return (
    <ActionForm action={inviteUser} hidden={{ role: 'partner' }} onDone={(r) => done({ name: partners.find((p) => p.id === who)?.name ?? name, token: r.data! })} className="space-y-4">
      <Choose name="partner_id" label="Who is it for?" options={partners.map((p) => ({ value: p.id, label: p.name }))} empty="Someone who is not a partner" value={who} onChange={setWho} />
      {!who && <Text name="name" label="Their name" value={name} onChange={(e) => setName(e.target.value)} />}
      <Text name="email" label="Their email" type="email" inputMode="email" hint="They sign in with this. The panel does not send any email." />
      <p className="note">They can see everything, add bills, calls and tasks, and answer questions with their own name. They cannot delete, change profit shares or publish.</p>
      <Foot><Submit>Make the link</Submit></Foot>
    </ActionForm>
  );
}

export function LoginTools({ id, name, on }: { id: string; name: string; on: boolean }) {
  const [token, setToken] = useState('');
  return (
    <>
      <ConfirmButton
        label="New link" icon={<KeyRound />} className="btn btn-quiet btn-sm" danger={false} title={`Make a new link for ${name}?`} yes="Make the link"
        text="Use this when they forgot their password or the first link got too old. Their old password works until they choose a new one." run={() => renewInvite(id)} onDone={(r) => setToken(r.data ?? '')}
      />
      <Drawer open={!!token} onClose={() => setToken('')} title="The link is ready">{token && <LinkReady name={name} token={token} />}</Drawer>
      {on ? (
        <ConfirmButton
          label="Turn off" icon={<Power />} className="btn btn-quiet btn-sm" title={`Turn off the login of ${name}?`} yes="Turn it off"
          text="They are signed out everywhere at once. What they added stays, and you can turn the login on again." run={() => setUserActive(id, false)}
        />
      ) : <TurnOn id={id} />}
    </>
  );
}

function TurnOn({ id }: { id: string }) {
  const [busy, run] = useRun();
  return <button type="button" className="btn btn-quiet btn-sm" disabled={busy} onClick={() => run(() => setUserActive(id, true))}><Power /> Turn on</button>;
}

// ── Claude ──────────────────────────────────────────────────────

export function Disconnect({ id, name }: { id: string; name: string }) {
  return (
    <ConfirmButton
      label="Turn off" icon={<Power />} className="btn btn-quiet btn-sm" title={`Turn off ${name}?`} yes="Turn it off"
      text="Claude can no longer open the panel with it. Nothing in the panel changes, and you can connect again at any time." run={() => revokeKey(id)}
    />
  );
}

export function MakeKey() {
  const [key, setKey] = useState('');
  return (
    <DrawerButton label="Make a key" icon={<KeyRound />} title={key ? 'Copy the key now' : 'Make a key'} className="btn btn-sm" onClosed={() => setKey('')}>
      {() => key ? (
        <div className="space-y-4">
          <p>This is the only time it is shown. Keep it where passwords are kept, and never paste it into a chat.</p>
          <p className="break-all rounded-xl bg-soft p-3.5 text-sm text-text">{key}</p>
          <CopyText label="Copy the key" text={key} done="Key copied" className="btn btn-main" />
        </div>
      ) : (
        <ActionForm action={createKey} onDone={(r) => setKey(r.data ?? '')} className="space-y-4">
          <Text name="name" label="What is it for?" defaultValue="Scheduled jobs" />
          <Foot><Submit>Make the key</Submit></Foot>
        </ActionForm>
      )}
    </DrawerButton>
  );
}

// ── Records from the old sheets ─────────────────────────────────

function FileBox() {
  const [name, setName] = useState('');
  const { errors } = useFormState();
  return (
    <div>
      <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-line-2 px-4 py-3 hover:bg-soft">
        <Upload className="h-5 w-5 flex-none text-faint" />
        <span className="min-w-0 flex-1 truncate font-medium text-text">{name || 'Choose the file'}</span>
        <input type="file" name="file" accept=".json,application/json" className="sr-only" onChange={(e) => setName(e.target.files?.[0]?.name ?? '')} />
      </label>
      {errors.file && <p className="error" role="alert">{errors.file}</p>}
    </div>
  );
}

export function ImportFile() {
  const [said, setSaid] = useState('');
  return (
    <ActionForm action={importRecords} onDone={(r) => setSaid(r.data ?? '')} className="space-y-3">
      <FileBox />
      <Submit className="btn">Bring the records in</Submit>
      {said && <p className="note note-good" role="status">{said}</p>}
    </ActionForm>
  );
}

export function ImportSwitch({ open }: { open: boolean }) {
  const [busy, run] = useRun();
  if (!open) return <button type="button" className="btn btn-sm" disabled={busy} onClick={() => run(() => setImportOpen(true))}>Open it again</button>;
  return (
    <ConfirmButton
      label="Everything is in, close it" className="btn btn-sm" danger={false} title="Close the import?" yes="Close it"
      text="Do this when the numbers here match the old sheets. After that nothing can be brought in by mistake." run={() => setImportOpen(false)}
    />
  );
}
