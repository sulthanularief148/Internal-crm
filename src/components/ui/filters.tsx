'use client';

import { LoaderCircle, Search, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

/**
 * Filters are kept in the page address, so going back, reloading or sending
 * the link to a partner shows the same list.
 */
export function useFilters(): { get: (k: string) => string; set: (patch: Record<string, string | null>) => void; pending: boolean } {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  return {
    pending,
    get: (k) => params.get(k) ?? '',
    set(patch) {
      const next = new URLSearchParams(params);
      // Any change of filter starts the list from the top again.
      next.delete('show');
      for (const [k, v] of Object.entries(patch)) if (v) next.set(k, v);
        else next.delete(k);
      start(() => router.replace(next.size ? `${path}?${next}` : path, { scroll: false }));
    },
  };
}

export function SearchBox({ placeholder, name = 'q', className = '' }: { placeholder: string; name?: string; className?: string }) {
  const f = useFilters();
  const from = f.get(name);
  const [text, setText] = useState(from);
  const [seen, setSeen] = useState(from);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Follow the address when it changes from somewhere else, such as the back button.
  if (from !== seen) {
    setSeen(from);
    if (from !== text.trim()) setText(from);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  const send = (v: string, wait: number) => {
    setText(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => f.set({ [name]: v.trim() || null }), wait);
  };
  return (
    <div className={`relative ${className}`} role="search">
      {f.pending ? <LoaderCircle className="spin pointer-events-none absolute left-3.5 top-1/2 -mt-[9px] h-[18px] w-[18px] text-faint" /> : <Search className="pointer-events-none absolute left-3.5 top-1/2 -mt-[9px] h-[18px] w-[18px] text-faint" />}
      <input className="input !rounded-full !pl-10 !pr-10" value={text} onChange={(e) => send(e.target.value, 260)} placeholder={placeholder} aria-label={placeholder} autoComplete="off" enterKeyHint="search" />
      {text && <button type="button" className="absolute right-1.5 top-1/2 -mt-4 flex h-8 w-8 items-center justify-center rounded-full text-faint hover:bg-soft hover:text-text" onClick={() => send('', 0)} aria-label="Clear the search"><X className="h-4 w-4" /></button>}
    </div>
  );
}

/** One filter with the phone's own list of choices. */
export function Filter({ name, label, all, options }: { name: string; label: string; all: string; options: (string | { value: string; label: string })[] }) {
  const f = useFilters();
  const value = f.get(name);
  return (
    <select className="filter" aria-label={label} value={value} data-on={value ? '' : undefined} onChange={(e) => f.set({ [name]: e.target.value || null })}>
      <option value="">{all}</option>
      {options.map((o) => {
        const x = typeof o === 'string' ? { value: o, label: o } : o;
        return <option key={x.value} value={x.value}>{x.label}</option>;
      })}
    </select>
  );
}

/** Clears every filter at once, shown only when something is filtered. */
export function ClearFilters({ names }: { names: string[] }) {
  const f = useFilters();
  if (!names.some((n) => f.get(n))) return null;
  return <button type="button" className="btn btn-quiet btn-sm" onClick={() => f.set(Object.fromEntries(names.map((n) => [n, null])))}><X /> Clear</button>;
}
