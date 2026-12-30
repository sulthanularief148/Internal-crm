'use client';

import type { ReactNode } from 'react';
import { AddProof } from '@/components/files/add-proof';
import { DrawerButton } from '@/components/ui/drawer';

export function AddOther({ entry, what, children }: { entry: string; what: string; children: ReactNode }) {
  return <DrawerButton label={children} title="Add a file" className="btn">{(close) => <AddProof entry={entry} what={what} onDone={close} />}</DrawerButton>;
}
