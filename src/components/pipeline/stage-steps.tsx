'use client';

import { useEffect, useOptimistic, useRef, useTransition } from 'react';
import { moveLead } from '@/app/actions';
import { toast } from '@/components/ui/toast';
import type { Result } from '@/lib/result';
import { STAGES, type Stage } from '@/lib/sales';
import { STAGE_MEANS, STAGE_ON_INK } from './stage';

/** The chosen stage sits on white in both themes, so it uses the light colours. */
const ON_WHITE: Record<Stage, string> = { New: '#c2a7fe', Warm: '#af86ff', Contacted: '#9b5aff', Replied: '#8800fa', 'Call booked': '#6800c1', 'Proposal sent': '#43087f', Won: '#12915a', Lost: '#6c6484' };

const LOST: Result = { ok: false, message: 'No connection. Nothing was moved', at: 0 };

/** The way from first contact to client. Tap a stage to move the company there. */
export function StageSteps({ id, stage: saved }: { id: string; stage: Stage }) {
  const [pending, start] = useTransition();
  const [stage, show] = useOptimistic(saved);
  const row = useRef<HTMLDivElement>(null);
  const at = STAGES.indexOf(stage);

  useEffect(() => {
    const el = row.current;
    const here = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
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
    <div className="steps" role="group" aria-label="Stage" ref={row}>
      {STAGES.map((s, i) => (
        <button key={s} type="button" className="step" aria-pressed={s === stage} data-past={i < at && stage !== 'Lost' ? '' : undefined} disabled={pending} onClick={() => go(s)} title={STAGE_MEANS[s]}>
          <span className="stroke" style={{ color: s === stage ? ON_WHITE[s] : STAGE_ON_INK[s] }} aria-hidden="true" />
          {s}
        </button>
      ))}
    </div>
  );
}
