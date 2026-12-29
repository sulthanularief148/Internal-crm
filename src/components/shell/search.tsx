'use client';

import { useRouter } from 'next/navigation';
import { FileText, FolderKanban, IndianRupee, Inbox, ListChecks, MailPlus, Newspaper, Search as SearchIcon, Sprout } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { onSearch } from './bus';

interface Hit {
  type: string;
  id: string;
  title: string;
  detail: string | null;
  href: string;
}

const LOOK: Record<string, { label: string; icon: typeof Sprout }> = {
  lead: { label: 'Company', icon: Sprout },
  entry: { label: 'Money', icon: IndianRupee },
  project: { label: 'Project', icon: FolderKanban },
  task: { label: 'Task', icon: ListChecks },
  enquiry: { label: 'Enquiry', icon: Inbox },
  post: { label: 'Article', icon: Newspaper },
  subscriber: { label: 'Subscriber', icon: MailPlus },
};

/** One box that looks through companies, money, tasks and everything else. */
export function Search() {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  const [state, setState] = useState<'idle' | 'looking' | 'done' | 'failed'>('idle');
  const [at, setAt] = useState(0);

  useEffect(() => {
    const stop = onSearch(() => setOpen(true));
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable]');
      if ((e.key === '/' && !typing) || (e.key === 'k' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', key);
    return () => {
      stop();
      document.removeEventListener('keydown', key);
    };
  }, []);

  useEffect(() => {
    if (open) ref.current?.showModal();
  }, [open]);

  useEffect(() => {
    const text = q.trim();
    if (text.length < 2) return;
    const stop = new AbortController();
    const t = setTimeout(async () => {
      setState('looking');
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(text)}`, { signal: stop.signal });
        if (!r.ok) throw new Error();
        setHits(((await r.json()) as { hits: Hit[] }).hits);
        setAt(0);
        setState('done');
      } catch {
        if (!stop.signal.aborted) setState('failed');
      }
    }, 160);
    return () => {
      clearTimeout(t);
      stop.abort();
    };
  }, [q]);

  const go = (h: Hit) => {
    ref.current?.close();
    router.push(h.href);
  };
  const shown = q.trim().length < 2 ? [] : hits;

  return (
    <dialog
      ref={ref} aria-label="Search"
      className="m-auto mt-[max(4.5rem,12vh)] w-[min(36rem,calc(100vw-1.5rem))] rounded-[20px] border border-line bg-page p-0 text-body shadow-2xl backdrop:bg-[rgb(18_13_32/0.55)]"
      onClose={() => { setOpen(false); setQ(''); setHits([]); setState('idle'); }}
      onPointerDown={(e) => e.target === ref.current && ref.current?.close()}
    >
      {open && (
        <>
          <div className="flex items-center gap-3 border-b border-line px-4">
            <SearchIcon className="h-5 w-5 flex-none text-faint" />
            <input
              autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Company, phone number, bill, task" aria-label="Search everything"
              className="h-14 w-full bg-transparent text-base text-text outline-none placeholder:text-faint" role="combobox" aria-expanded={shown.length > 0} aria-controls="hits"
              aria-activedescendant={shown[at] ? `hit-${at}` : undefined}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setAt((n) => Math.min(n + 1, shown.length - 1)); }
                if (e.key === 'ArrowUp') { e.preventDefault(); setAt((n) => Math.max(n - 1, 0)); }
                if (e.key === 'Enter' && shown[at]) { e.preventDefault(); go(shown[at]); }
              }}
            />
          </div>
          <ul id="hits" role="listbox" className="max-h-[60vh] overflow-y-auto p-2">
            {shown.map((h, i) => {
              const look = LOOK[h.type] ?? { label: h.type, icon: FileText };
              const Icon = look.icon;
              return (
                <li
                  key={`${h.type}-${h.id}`} id={`hit-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => go(h)}
                  className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 aria-selected:bg-soft"
                >
                  <Icon className="h-[18px] w-[18px] flex-none text-violet-text" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-text">{h.title}</span>
                    {h.detail && <span className="block truncate text-[0.8125rem] text-faint">{h.detail}</span>}
                  </span>
                  <span className="text-[0.8125rem] text-faint">{look.label}</span>
                </li>
              );
            })}
          </ul>
          {!shown.length && (
            <p className="px-4 pb-5 pt-2 text-sm text-faint" role="status">
              {q.trim().length < 2 ? 'Type two letters or more. After a missed call, paste the number to see who it was.' : state === 'failed' ? 'No connection. Try again in a moment.' : state === 'done' ? `Nothing matches "${q.trim()}".` : 'Looking.'}
            </p>
          )}
        </>
      )}
    </dialog>
  );
}
