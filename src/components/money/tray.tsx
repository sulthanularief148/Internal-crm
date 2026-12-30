'use client';

import { FilePlus2, Link2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { addProof, removeFile } from '@/app/actions';
import { Slip } from '@/components/files/slip';
import type { FileView } from '@/components/files/bus';
import { openAdd } from '@/components/shell/bus';
import { useMayChange } from '@/components/shell/who';
import { ConfirmButton } from '@/components/ui/confirm';
import { DrawerButton } from '@/components/ui/drawer';
import { ActionForm, Foot, Picks, Submit, useFormState } from '@/components/ui/form';

export interface OpenEntry {
  id: string;
  what: string;
  amount: string;
  date: string;
  wants: 'bill' | 'payment';
}

/** Finds the entry a photo belongs to, among those still waiting for proof. */
export function PickEntry({ entries, picked, pick }: { entries: OpenEntry[]; picked: string; pick: (e: OpenEntry) => void }) {
  const [q, setQ] = useState('');
  const { errors } = useFormState();
  const list = entries.filter((e) => `${e.what} ${e.amount}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 30);
  return (
    <fieldset>
      <legend className="label">Which entry does it belong to?</legend>
      {entries.length > 6 && <input className="input mb-2" placeholder="Type a name or an amount" aria-label="Find an entry" value={q} onChange={(e) => setQ(e.target.value)} />}
      <div className="rows max-h-80 overflow-y-auto rounded-xl border border-line">
        {list.map((e) => (
          <label key={e.id} className="flex min-h-14 cursor-pointer items-center gap-3 px-3.5 py-2 hover:bg-soft has-[:checked]:bg-violet-soft">
            <input type="radio" name="id" value={e.id} checked={picked === e.id} onChange={() => pick(e)} className="h-5 w-5 flex-none accent-[#8800fa]" />
            <span className="min-w-0 flex-1"><span className="block truncate font-medium text-text">{e.what}</span><span className="block text-[0.8125rem] text-faint">{e.date}</span></span>
            <span className="num flex-none font-semibold text-text">{e.amount}</span>
          </label>
        ))}
        {!list.length && <p className="px-3.5 py-3 text-sm text-faint">No entry is waiting for proof.</p>}
      </div>
      {errors.id && <p className="error">{errors.id}</p>}
    </fieldset>
  );
}

function Match({ file, entries, done }: { file: FileView; entries: OpenEntry[]; done: () => void }) {
  const [entry, setEntry] = useState('');
  const [role, setRole] = useState('bill');
  return (
    <ActionForm action={addProof} onDone={done} hidden={{ file_id: file.id }} className="space-y-5">
      <PickEntry entries={entries} picked={entry} pick={(e) => { setEntry(e.id); setRole(e.wants); }} />
      <Picks name="role" label="What does it show?" options={[{ value: 'bill', label: 'The bill' }, { value: 'payment', label: 'Payment proof' }, { value: 'other', label: 'Something else' }]} value={role} onChange={setRole} />
      <Foot><Submit disabled={!entry}>Match it</Submit></Foot>
    </ActionForm>
  );
}

/** Photos kept for later, each waiting to be matched to a bill. */
export function Tray({ files, entries, mayRemove }: { files: FileView[]; entries: OpenEntry[]; mayRemove: boolean }) {
  const mayChange = useMayChange();
  return (
    <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
      {files.map((f, i) => (
        <li key={f.id} className="board flex gap-4 p-3.5">
          <Slip files={files} at={i} className="!h-[104px] !w-[78px]" />
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
            <p className="line-clamp-2 font-medium text-text">{f.title}</p>
            {mayChange && (
              <div className="flex flex-wrap gap-1.5">
                <DrawerButton label="Match" icon={<Link2 />} title="Match it to an entry" className="btn btn-sm btn-main">{(close) => <Match file={f} entries={entries} done={close} />}</DrawerButton>
                <button type="button" className="btn btn-sm" onClick={() => openAdd({ kind: 'bill', preset: { file_id: f.id } })}><FilePlus2 /> New bill</button>
                {mayRemove && <ConfirmButton icon={<Trash2 />} ariaLabel={`Remove ${f.title}`} className="btn btn-quiet btn-icon btn-sm" title="Remove this file?" text="Use this for photos that were kept by mistake." yes="Remove" run={() => removeFile(f.id)} />}
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
