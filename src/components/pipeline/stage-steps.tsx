'use client';

import { useEffect, useOptimistic, useRef, useTransition } from 'react';
import { moveLead } from '@/app/actions';
import { useMayChange } from '@/components/shell/who';
import { toast } from '@/components/ui/toast';
import type { Result } from '@/lib/result';
import { STAGES, type Stage } from '@/lib/sales';
import { STAGE_COLOR, STAGE_MEANS } from './stage';

const LOST: Result = { ok: false, message: 'No connection. Nothing was moved', at: 0 };

/** The way from first contact to client. Tap a stage to move the company there. */
export function StageSteps({ id, stage: saved }: { id: string; stage: Stage }) {
  const mayChange = useMayChange();
  const [pending, start] = useTransition();
  const [stage, show] = useOptimistic(saved);
  const row = useRef<HTMLDivElement>(null);
  const at = STAGES.indexOf(stage);

  useEffect(() => {
    const el = row.current;
    const here = el?.querySelector<HTMLElement>('[data-here]');
    if (el && here) el.scrollLeft = here.offsetLeft - el.clientWidth / 2 + here.clientWidth / 2;
  }, []);

  function go(to: Stage, undo = true) {
    const from = stage;
    if (to === from) return;
    start(async () => {
      show(to);
      const r = await moveLead(id, to).catch(() => LOST);
      toast(r.message ?? 'Moved', r.ok && undo ? { label: 'Undo', run: () => go(from, false) } : undefined);
    });
  }

  return (
    <div className="steps" role={mayChange ? 'group' : 'list'} aria-label="Stage" ref={row}>
      {STAGES.map((s, i) => {
        const here = s === stage;
        const look = { className: 'step', title: STAGE_MEANS[s], 'data-here': here ? '' : undefined, 'data-past': i < at && stage !== 'Lost' ? '' : undefined };
        const inside = (
          <>
            <span className="stroke" style={{ color: STAGE_COLOR[s] }} aria-hidden="true" />
            {s}
          </>
        );
        return mayChange ? (
          <button key={s} type="button" {...look} aria-pressed={here} disabled={pending} onClick={() => go(s)}>{inside}</button>
        ) : (
          <span key={s} role="listitem" {...look} aria-current={here ? 'step' : undefined}>{inside}</span>
        );
      })}
    </div>
  );
}
