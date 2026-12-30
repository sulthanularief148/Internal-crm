'use client';

import type { ReactNode } from 'react';
import { AddProof } from '@/components/files/add-proof';
import { useMayChange } from '@/components/shell/who';
import { DrawerButton } from '@/components/ui/drawer';

export function AddOther({ entry, what, children }: { entry: string; what: string; children: ReactNode }) {
  if (!useMayChange()) return null;
  return <DrawerButton label={children} title="Add a file" className="btn">{(close) => <AddProof entry={entry} what={what} onDone={close} />}</DrawerButton>;
}
