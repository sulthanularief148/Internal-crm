'use client';

import Link from 'next/link';
import { useOptimistic, useState, useTransition, type DragEvent } from 'react';
import { moveLead } from '@/app/actions';
import { useMayChange } from '@/components/shell/who';
import { Due } from '@/components/ui/due';
import { toast } from '@/components/ui/toast';
import type { Result } from '@/lib/result';
import { STAGES, type Stage } from '@/lib/sales';
import type { LeadRow } from '@/server/leads';
import { STAGE_COLOR, STAGE_MEANS } from './stage';

const LOST: Result = { ok: false, message: 'No connection. Nothing was moved', at: 0 };

/** Companies as cards in a column for each stage. Drag one, or use its stage list. */
export function LeadBoard({ leads, today }: { leads: LeadRow[]; today: string }) {
  const mayChange = useMayChange();
  const [, start] = useTransition();
  const [rows, move] = useOptimistic(leads, (now: LeadRow[], m: { id: string; stage: Stage }) => now.map((l) => (l.id === m.id ? { ...l, stage: m.stage } : l)));
  const [held, setHeld] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);

  function put(id: string, stage: Stage, undo = true) {
    const lead = leads.find((l) => l.id === id);
    const from = rows.find((l) => l.id === id)?.stage;
    if (!lead || !from || from === stage) return;
    start(async () => {
      move({ id, stage });
      const r = await moveLead(id, stage).catch(() => LOST);
      if (!r.ok) toast(r.message);
      else toast(`${lead.company} moved to ${stage}`, undo ? { label: 'Undo', run: () => put(id, from, false) } : undefined);
    });
  }

  const drop = (stage: Stage) => (e: DragEvent) => {
    e.preventDefault();
    setOver(null);
    put(e.dataTransfer.getData('text/plain'), stage);
  };

  return (
    <div className="columns">
      {STAGES.map((stage) => {
        const list = rows.filter((l) => l.stage === stage);
        const closed = stage === 'Won' || stage === 'Lost';
        return (
          <section
            key={stage} className="column" aria-label={`${stage}, ${list.length}`} data-over={over === stage ? '' : undefined}
            onDragOver={(e) => { e.preventDefault(); if (over !== stage) setOver(stage); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null); }} onDrop={drop(stage)}
          >
            <h2 className="flex items-center gap-2 px-1.5 py-1 !text-[0.9375rem]" data-tip={STAGE_MEANS[stage]}>
              <span className="stroke !h-4 !w-[3.5px] flex-none" style={{ color: STAGE_COLOR[stage] }} aria-hidden="true" />
              {stage}
              <span className="num ml-auto text-[0.8125rem] font-medium text-faint">{list.length}</span>
            </h2>
            {list.map((l) => (
              <article
                key={l.id} className="lead-card" draggable={mayChange} data-held={held === l.id ? '' : undefined}
                onDragStart={(e) => { e.dataTransfer.setData('text/plain', l.id); e.dataTransfer.effectAllowed = 'move'; setHeld(l.id); }} onDragEnd={() => { setHeld(null); setOver(null); }}
              >
                <Link href={`/pipeline/${l.id}`} className="block font-semibold leading-snug text-text after:absolute after:inset-0 after:rounded-[13px]" draggable={false}>{l.company}</Link>
                {!closed && l.next_step && <p className="mt-1 line-clamp-2 text-[0.8125rem] leading-snug">{l.next_step}</p>}
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  {closed ? <span className="truncate text-[0.8125rem] text-faint">{l.segment}</span> : l.next_date ? <Due day={l.next_date} time={l.next_time} today={today} /> : <span className="text-[0.8125rem] text-faint">No date</span>}
                  {mayChange && (
                    <select
                      className="relative -mr-1.5 h-8 w-[4.75rem] cursor-pointer appearance-none rounded-full bg-transparent px-2 text-right text-[0.8125rem] font-medium text-faint hover:bg-soft hover:text-text"
                      value="" aria-label={`Move ${l.company} to another stage`} onChange={(e) => put(l.id, e.target.value as Stage)}
                    >
                      <option value="" disabled>Move</option>
                      {STAGES.filter((s) => s !== l.stage).map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  )}
                </div>
              </article>
            ))}
            {!list.length && <p className="px-1.5 text-[0.8125rem] text-faint">{STAGE_MEANS[stage]}</p>}
          </section>
        );
      })}
    </div>
  );
}
