'use client';

import { FolderUp, Link2, Receipt } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { addProof, dropFiles } from '@/app/actions';
import { EntryForm } from '@/components/forms/entry-form';
import { WithChoices } from '@/components/forms/parts';
import { PickEntry, type OpenEntry } from '@/components/money/tray';
import { openAdd } from '@/components/shell/bus';
import { Empty } from '@/components/shell/page';
import { ActionForm, Picks, Submit, Text } from '@/components/ui/form';
import { Photos, prepare, type Ready } from '@/components/ui/photos';

const BOX = 'wf-shared';

/** Takes the photos the service worker kept, and empties the box. */
async function collect(): Promise<Ready[]> {
  if (!('caches' in window)) return [];
  const box = await caches.open(BOX);
  const out: Ready[] = [];
  for (const key of await box.keys()) {
    const r = await box.match(key);
    if (!r) continue;
    const blob = await r.blob();
    out.push(await prepare(new File([blob], decodeURIComponent(r.headers.get('X-Name') ?? 'photo'), { type: blob.type })));
  }
  await caches.delete(BOX);
  return out;
}

// React runs effects twice while developing, and the box can be emptied once.
let taking: Promise<Ready[]> | null = null;

/** For someone who only looks: the photo goes nowhere, so the phone does not keep it either. */
export function NotKept() {
  useEffect(() => {
    if ('caches' in window) void caches.delete(BOX);
  }, []);
  return <Empty title="The photo was not added">Your login can look at everything. Send the photo to the owner, who can add it.</Empty>;
}

const KINDS = [
  { value: 'proof', label: 'Proof for an entry', icon: <Link2 /> },
  { value: 'bill', label: 'A new bill', icon: <Receipt /> },
  { value: 'later', label: 'Keep it for later', icon: <FolderUp /> },
];

export function ShareInbox({ entries, again }: { entries: OpenEntry[]; again: boolean }) {
  const router = useRouter();
  const [photos, setPhotos] = useState<Ready[] | null>(null);
  const [problem, setProblem] = useState('');
  const [kind, setKind] = useState(entries.length ? 'proof' : 'bill');
  const [entry, setEntry] = useState('');
  const [role, setRole] = useState('payment');

  useEffect(() => {
    let live = true;
    taking ??= collect();
    taking.then((list) => live && setPhotos(list), (err: Error) => live && (setProblem(err.message), setPhotos([])));
    return () => {
      live = false;
      setTimeout(() => (taking = null), 0);
    };
  }, []);

  if (!photos) return <div className="skeleton h-40" aria-busy="true" aria-label="Reading the photo" />;
  if (!photos.length) {
    return (
      <Empty title={problem || (again ? 'Share the photo once more' : 'Nothing was shared yet')} action={<button type="button" className="btn btn-main" onClick={() => openAdd({ kind: 'files' })}>Pick a photo instead</button>}>
        {again && 'The phone was still getting ready the first time. '}In your payment app or gallery, press Share and choose WebFarm. The photo opens here.
      </Empty>
    );
  }
  return (
    <div className="max-w-xl space-y-7">
      <Picks name="what" label="What did you share?" options={KINDS} value={kind} onChange={setKind} />
      {kind === 'proof' && (
        <ActionForm action={addProof} onDone={() => router.push('/money/receipts')} className="space-y-5">
          <Photos name={role} label="The photo" initial={photos} />
          <PickEntry entries={entries} picked={entry} pick={(e) => { setEntry(e.id); setRole(e.wants); }} />
          <Picks name="shows" label="What does it show?" options={[{ value: 'payment', label: 'Payment proof' }, { value: 'bill', label: 'The bill' }, { value: 'other', label: 'Something else' }]} value={role} onChange={setRole} />
          <Submit disabled={!entry}>Add the proof</Submit>
        </ActionForm>
      )}
      {kind === 'bill' && <WithChoices>{(choices) => <EntryForm choices={choices} fixed photos={photos} onDone={(r) => router.push(`/money/${r.id}`)} />}</WithChoices>}
      {kind === 'later' && (
        <ActionForm action={dropFiles} onDone={() => router.push('/money/receipts')} className="space-y-5">
          <Photos name="photo" label="The photo" initial={photos} max={6} />
          <Text name="title" label="What is it?" optional placeholder="Payment screenshot for the domain" />
          <Submit>Keep in Receipts</Submit>
        </ActionForm>
      )}
    </div>
  );
}
