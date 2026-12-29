'use client';

import { LoaderCircle } from 'lucide-react';
import { useState, useTransition, type ReactNode } from 'react';
import type { Result } from '@/lib/result';
import { Drawer } from './drawer';
import { toast } from './toast';

/** Runs something small straight away, for example ticking off a task. */
export function useRun(): [boolean, (work: () => Promise<Result>, done?: (r: Extract<Result, { ok: true }>) => void) => void] {
  const [pending, start] = useTransition();
  return [
    pending,
    (work, done) =>
      start(async () => {
        const r = await work().catch((): Result => ({ ok: false, message: 'No connection. Try again in a moment', at: 0 }));
        if (r.message) toast(r.message);
        if (r.ok) done?.(r);
      }),
  ];
}

/** Asks first, in plain words, before something that is hard to take back. */
export function ConfirmButton({
  label, icon, title, text, yes, run, className = 'btn btn-quiet', danger = true, ask, onDone, ariaLabel,
}: {
  label?: ReactNode; icon?: ReactNode; title: string; text: ReactNode; yes: string; run: (answer: string) => Promise<Result>; className?: string; danger?: boolean;
  /** Asks for a reason in words as well. */
  ask?: { label: string; placeholder?: string }; onDone?: (r: Extract<Result, { ok: true }>) => void; ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState('');
  const [pending, go] = useRun();
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} aria-label={ariaLabel}>
        {icon}
        {label}
      </button>
      <Drawer open={open} onClose={() => setOpen(false)} title={title}>
        <div className="text-body">{text}</div>
        {ask && (
          <label className="mt-4 block">
            <span className="label">{ask.label}</span>
            <input className="input" value={answer} placeholder={ask.placeholder} onChange={(e) => setAnswer(e.target.value)} />
          </label>
        )}
        <div className="mt-6 flex gap-2">
          <button
            type="button" className={`btn ${danger ? 'btn-bad' : 'btn-main'}`} disabled={pending || (!!ask && !answer.trim())}
            onClick={() => go(() => run(answer), (r) => { setOpen(false); onDone?.(r); })}
          >
            {pending && <LoaderCircle className="spin" />}
            {yes}
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => setOpen(false)}>Keep it</button>
        </div>
      </Drawer>
    </>
  );
}
