'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const AWAY_MS = 15_000;

/**
 * Brings the page up to date when someone comes back to it, because Claude or
 * the owner may have changed things meanwhile. Open windows and half-typed text
 * stay as they are.
 */
export function FreshOnReturn() {
  const router = useRouter();
  useEffect(() => {
    let left = 0;
    const leave = () => {
      left ||= Date.now();
    };
    const back = () => {
      const away = left ? Date.now() - left : 0;
      left = 0;
      if (away >= AWAY_MS) router.refresh();
    };
    const change = () => (document.visibilityState === 'hidden' ? leave() : back());
    document.addEventListener('visibilitychange', change);
    window.addEventListener('blur', leave);
    window.addEventListener('focus', back);
    window.addEventListener('pageshow', back);
    return () => {
      document.removeEventListener('visibilitychange', change);
      window.removeEventListener('blur', leave);
      window.removeEventListener('focus', back);
      window.removeEventListener('pageshow', back);
    };
  }, [router]);
  return null;
}

/** For a page that is waiting for something to arrive. Looks again every few seconds while it is on screen. */
export function FreshEvery({ seconds }: { seconds: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => document.visibilityState === 'visible' && router.refresh(), seconds * 1000);
    return () => clearInterval(t);
  }, [router, seconds]);
  return null;
}
