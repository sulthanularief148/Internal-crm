'use client';

import { Moon, Sun } from 'lucide-react';
import { useTransition } from 'react';
import { setTheme } from '@/app/actions';
import { FRAME, type Theme } from '@/lib/theme';

const ofDevice = (): Theme => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const now = (): Theme => (document.documentElement.dataset.theme as Theme | undefined) ?? ofDevice();

/** Shows the colours at once. The server remembers them for the next visit. */
export function showTheme(theme: Theme | 'auto'): void {
  if (theme === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  for (const bar of document.querySelectorAll('meta[name="theme-color"]')) bar.setAttribute('content', FRAME[now()]);
}

/** One press changes between light and dark. The third choice, the same as the device, is in Settings. */
export function ThemeSwitch({ className = 'btn btn-icon btn-sm' }: { className?: string }) {
  const [, start] = useTransition();
  function change() {
    const to = now() === 'dark' ? 'light' : 'dark';
    showTheme(to);
    start(() => setTheme(to));
  }
  return (
    <button type="button" className={className} onClick={change} title="Light or dark colours">
      <span className="contents dark:hidden"><Moon /><span className="sr-only">Change to dark colours</span></span>
      <span className="hidden dark:contents"><Sun /><span className="sr-only">Change to light colours</span></span>
    </button>
  );
}
