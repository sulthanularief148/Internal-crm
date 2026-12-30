'use client';

import type { ReactNode } from 'react';
import { openAdd, type AddKind } from './bus';

/** A button that opens the shared "add" drawer with something filled in. */
export function AddButton({ kind, preset, children, className = 'btn btn-main', ariaLabel }: { kind: AddKind; preset?: Record<string, string | null | undefined>; children: ReactNode; className?: string; ariaLabel?: string }) {
  return (
    <button type="button" className={className} onClick={() => openAdd({ kind, preset })} aria-label={ariaLabel}>
      {children}
    </button>
  );
}
