'use client';

import { PenLine, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { removeLead, restoreLead } from '@/app/actions';
import { LeadForm, type LeadValues } from '@/components/forms/lead-form';
import { useMayChange } from '@/components/shell/who';
import { ConfirmButton, useRun } from '@/components/ui/confirm';
import { DrawerButton } from '@/components/ui/drawer';

export function EditLead({ lead, choices }: { lead: LeadValues; choices: { segments: string[]; owners: string[] } }) {
  if (!useMayChange()) return null;
  return (
    <DrawerButton label="Edit" icon={<PenLine />} title={`Edit ${lead.company}`} className="btn btn-quiet btn-sm" wide>
      {(close) => <LeadForm lead={lead} choices={choices} onDone={close} />}
    </DrawerButton>
  );
}

export function RemoveLead({ id, company }: { id: string; company: string }) {
  const router = useRouter();
  return (
    <ConfirmButton
      label="Remove from the pipeline" icon={<Trash2 />} className="btn btn-quiet btn-sm !text-bad-text" title={`Remove ${company}?`} yes="Remove"
      text="It leaves the pipeline with its history. You can bring it back from History." run={() => removeLead(id)} onDone={() => router.push('/pipeline')}
    />
  );
}

export function BringBack({ id }: { id: string }) {
  const [pending, run] = useRun();
  return <button type="button" className="btn btn-main btn-sm" disabled={pending} onClick={() => run(() => restoreLead(id))}>Bring it back</button>;
}
