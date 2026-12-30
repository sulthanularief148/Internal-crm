'use client';

import { Ban, Copy, Link2Off, PenLine } from 'lucide-react';
import { cancelEntry, detachProof, restoreEntry } from '@/app/actions';
import { EntryForm, type EntryValues } from '@/components/forms/entry-form';
import { WithChoices } from '@/components/forms/parts';
import { useMayChange } from '@/components/shell/who';
import { ConfirmButton, useRun } from '@/components/ui/confirm';
import { DrawerButton } from '@/components/ui/drawer';
import { toast } from '@/components/ui/toast';

export function EditEntry({ entry, className = 'btn' }: { entry: EntryValues; className?: string }) {
  if (!useMayChange()) return null;
  return (
    <DrawerButton label="Edit" icon={<PenLine />} title="Edit this entry" className={className}>
      {(close) => <WithChoices>{(choices) => <EntryForm entry={entry} choices={choices} onDone={close} />}</WithChoices>}
    </DrawerButton>
  );
}

export function CancelEntry({ id, what }: { id: string; what: string }) {
  return (
    <ConfirmButton
      label="Cancel this entry" icon={<Ban />} className="btn btn-quiet btn-sm !text-bad-text" title="Cancel this entry?" yes="Cancel the entry"
      text={<><b>{what}</b> stops counting in every total. It stays in the book with your reason, so nothing disappears.</>}
      ask={{ label: 'Why?', placeholder: 'Entered twice' }} run={(reason) => cancelEntry(id, reason)}
    />
  );
}

export function RestoreEntry({ id }: { id: string }) {
  const [pending, run] = useRun();
  return <button type="button" className="btn btn-main btn-sm" disabled={pending} onClick={() => run(() => restoreEntry(id))}>Bring it back</button>;
}

export function TakeOff({ entry, file, title }: { entry: string; file: string; title: string }) {
  return (
    <ConfirmButton
      icon={<Link2Off />} ariaLabel={`Take ${title} off this entry`} className="btn btn-quiet btn-icon btn-sm" title="Take this file off the entry?" yes="Take it off"
      text="The file stays in Receipts, so you can add it to the right entry." run={() => detachProof(entry, file)}
    />
  );
}

/** Copies a ready message, or opens WhatsApp with it. */
export function AskFor({ name, text }: { name: string; text: string }) {
  if (!useMayChange()) return null;
  return (
    <span className="flex gap-1.5">
      <a className="btn btn-sm" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener">Ask on WhatsApp</a>
      <button type="button" className="btn btn-sm btn-icon btn-quiet" aria-label={`Copy the message for ${name}`} title="Copy the message" onClick={() => void navigator.clipboard.writeText(text).then(() => toast('Message copied'), () => toast('Copying is not allowed here'))}><Copy /></button>
    </span>
  );
}
