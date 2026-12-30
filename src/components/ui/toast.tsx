'use client';

import { useEffect, useRef, useState } from 'react';

interface Toast {
  id: number;
  text: string;
  then?: { label: string; run: () => void };
}

const listeners = new Set<(t: Toast) => void>();
let count = 0;

/** Says what just happened, with one thing to do about it: "Undo" or "Open". */
export function toast(text: string, then?: { label: string; run: () => void }): void {
  const t = { id: ++count, text, then };
  listeners.forEach((l) => l(t));
}

export function Toaster() {
  const [list, setList] = useState<Toast[]>([]);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const add = (t: Toast) => {
      setList((old) => [...old.slice(-2), t]);
      setTimeout(() => setList((old) => old.filter((x) => x.id !== t.id)), t.then ? 8000 : 4500);
    };
    listeners.add(add);
    return () => void listeners.delete(add);
  }, []);

  // Showing it again puts it above any open drawer.
  useEffect(() => {
    const el = box.current;
    if (!el?.showPopover) return;
    if (el.matches(':popover-open')) el.hidePopover();
    if (list.length) el.showPopover();
  }, [list]);

  return (
    <div ref={box} popover="manual" className="toasts" role="status" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className="toast">
          <span>{t.text}</span>
          {t.then && (
            <button
              type="button"
              className="font-semibold text-[#c7a6ff] hover:underline"
              onClick={() => {
                t.then!.run();
                setList((old) => old.filter((x) => x.id !== t.id));
              }}
            >
              {t.then.label}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
