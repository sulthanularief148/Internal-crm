'use client';

import { useState } from 'react';
import { addProof } from '@/app/actions';
import { ActionForm, Foot, Picks, Submit } from '@/components/ui/form';
import { Photos } from '@/components/ui/photos';

const ROLES = [{ value: 'bill', label: 'The bill' }, { value: 'payment', label: 'Payment proof' }, { value: 'other', label: 'Something else' }];

export function AddProof({ entry, what, role: first, onDone }: { entry: string; what: string; role?: 'bill' | 'payment' | 'other'; onDone: () => void }) {
  const [role, setRole] = useState<string>(first ?? 'bill');
  return (
    <ActionForm action={addProof} onDone={onDone} hidden={{ id: entry }} className="space-y-5">
      <p>For <b>{what}</b></p>
      <Picks name="shows" label="What does it show?" options={ROLES} value={role} onChange={setRole} />
      <Photos name={role} label="Photo, screenshot or PDF" />
      {role !== 'other' && (
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" name="part" className="h-5 w-5 accent-[#8800fa]" />
          <span>This is only a part of the proof</span>
        </label>
      )}
      <Foot><Submit>Add it</Submit></Foot>
    </ActionForm>
  );
}
