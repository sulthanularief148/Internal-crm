'use client';

import { useEffect } from 'react';

/** Lets the phone's share sheet hand photos to the panel. See public/sw.js. */
export function PhoneApp() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const t = setTimeout(() => void navigator.serviceWorker.register('/sw.js').catch(() => undefined), 3000);
    return () => clearTimeout(t);
  }, []);
  return null;
}
