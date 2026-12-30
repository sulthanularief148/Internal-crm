import { STAGES, type Stage } from '@/lib/sales';

export const STAGE_COLOR: Record<Stage, string> = {
  New: 'var(--s1)', Warm: 'var(--s2)', Contacted: 'var(--s3)', Replied: 'var(--s4)', 'Call booked': 'var(--s5)', 'Proposal sent': 'var(--s6)', Won: 'var(--good)', Lost: 'var(--s-lost)',
};

/** What is written on a stage's colour. */
export const STAGE_INK: Record<Stage, string> = {
  New: 'var(--ink-pale)', Warm: 'var(--ink-pale)', Contacted: 'var(--ink-mid)', Replied: 'var(--ink-deep)', 'Call booked': 'var(--ink-deep)', 'Proposal sent': 'var(--ink-deep)', Won: 'var(--ink-deep)', Lost: 'var(--ink-pale)',
};

export const STAGE_MEANS: Record<Stage, string> = {
  New: 'Not contacted yet', Warm: 'Knows us, or was introduced', Contacted: 'We wrote or called, no answer yet', Replied: 'They answered us', 'Call booked': 'A call or meeting is set', 'Proposal sent': 'They have our price', Won: 'They became a client', Lost: 'Not going ahead',
};

/** A leaning stroke in the colour of the stage, and the stage in words. */
export function StageTag({ stage, className = '' }: { stage: Stage; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap text-[0.8125rem] font-medium text-body ${className}`}>
      <span className="stroke !h-3.5 !w-[3.5px] flex-none" style={{ color: STAGE_COLOR[stage] }} aria-hidden="true" />
      {stage}
    </span>
  );
}

export const stageOrder = (s: Stage) => STAGES.indexOf(s);
