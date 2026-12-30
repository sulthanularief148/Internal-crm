'use client';

import { Sprout, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { addEnquiryNote, enquiryToPipeline, removeEnquiry, saveEnquiry } from '@/app/actions';
import { useMayChange } from '@/components/shell/who';
import { ConfirmButton, useRun } from '@/components/ui/confirm';
import { Facts } from '@/components/ui/facts';
import { ActionForm, Area, Choose, Submit, Text } from '@/components/ui/form';
import { ENQUIRY_PRIORITIES, ENQUIRY_STATUSES } from '@/lib/enquiries';
import { statusWords } from './chips';

export function ToPipeline({ id }: { id: number }) {
  const mayChange = useMayChange();
  const router = useRouter();
  const [pending, run] = useRun();
  if (!mayChange) return null;
  return <button type="button" className="btn btn-main" disabled={pending} onClick={() => run(() => enquiryToPipeline(id), (r) => router.push(`/pipeline/${r.id}`))}><Sprout /> Add to the pipeline</button>;
}

export function EnquiryState({ id, status, priority, owner }: { id: number; status: string; priority: string; owner: string }) {
  const answers = owner === 'Unassigned' ? '' : owner;
  if (!useMayChange()) return <Facts items={[['Status', statusWords(status)], ['Priority', priority], ['Who answers them', answers || 'Nobody yet']]} />;
  return (
    <ActionForm action={saveEnquiry} hidden={{ id: String(id) }} className="board space-y-4 p-4">
      <div className="grid grid-cols-2 gap-3">
        <Choose name="status" label="Status" options={ENQUIRY_STATUSES.map((s) => ({ value: s, label: statusWords(s) }))} defaultValue={status} />
        <Choose name="priority" label="Priority" options={ENQUIRY_PRIORITIES.map((s) => ({ value: s, label: s }))} defaultValue={priority} />
      </div>
      <Text name="assigned_executive" label="Who answers them" defaultValue={answers} placeholder="Nobody yet" />
      <Submit className="btn">Save</Submit>
    </ActionForm>
  );
}

export function AddNote({ id }: { id: number }) {
  const mayChange = useMayChange();
  // A new key empties the box after the note is saved.
  const [turn, setTurn] = useState(0);
  if (!mayChange) return null;
  return (
    <ActionForm key={turn} action={addEnquiryNote} hidden={{ id: String(id) }} onDone={() => setTurn((n) => n + 1)} className="space-y-3">
      <Area name="note" label="Add a note" rows={2} placeholder="Called them, they want a price by Friday" />
      <Submit className="btn">Save note</Submit>
    </ActionForm>
  );
}

export function RemoveEnquiry({ id, name }: { id: number; name: string }) {
  const router = useRouter();
  return (
    <ConfirmButton
      label="Delete this person's details" icon={<Trash2 />} className="btn btn-quiet btn-sm !text-bad-text" title={`Delete the enquiry from ${name}?`} yes="Delete for good"
      text="Everything they sent, with their files, is deleted for good. This cannot be undone. Use it for spam, or when someone asks you to delete their data." run={() => removeEnquiry(id)} onDone={() => router.push('/enquiries')}
    />
  );
}
