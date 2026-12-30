'use client';

import { createContext, useContext, type ReactNode } from 'react';

const MayChange = createContext(false);

/** Tells every part of the panel whether the person who signed in may change things. */
export function Who({ mayChange, children }: { mayChange: boolean; children: ReactNode }) {
  return <MayChange value={mayChange}>{children}</MayChange>;
}

/**
 * Partners see everything and change nothing. A button that changes something
 * asks this first, and stays away for them. The server refuses them as well.
 */
export const useMayChange = (): boolean => useContext(MayChange);
