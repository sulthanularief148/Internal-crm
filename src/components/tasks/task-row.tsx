'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { useOptimistic, useTransition } from 'react';
import { setTaskStatus } from '@/app/actions';
import { useMayChange } from '@/components/shell/who';
import { Due } from '@/components/ui/due';
import { toast } from '@/components/ui/toast';
import type { Result } from '@/lib/result';

export interface TaskBrief {
  id: string;
  title: string;
  who: string | null;
  agent: string | null;
  due: string | null;
  due_note: string | null;
  status: string;
  status_note: string | null;
  lead_name: string | null;
  project_name: string | null;
}

const LOST: Result = { ok: false, message: 'No connection. Try again in a moment', at: 0 };
const DOT: Record<string, string> = { todo: 'bg-line-2', doing: 'bg-violet', waiting: 'bg-warn' };

/**
 * A task with a box to tick. Ticking can be undone for a few seconds. Someone
 * who only looks sees a dot there, because a box would ask to be ticked.
 */
export function TaskRow({ task, today, onOpen }: { task: TaskBrief; today: string; onOpen?: () => void }) {
  const mayChange = useMayChange();
  const [pending, start] = useTransition();
  const [status, show] = useOptimistic(task.status);
  const done = status === 'done' || status === 'dropped';

  function set(to: string, undo?: string) {
    start(async () => {
      show(to);
      const r = await setTaskStatus(task.id, to).catch(() => LOST);
      if (!r.ok) toast(r.message);
      else if (undo) toast('Task done', { label: 'Undo', run: () => set(undo) });
    });
  }

  const people = [task.who, task.lead_name, task.project_name].filter(Boolean).join(', ');
  const text = (
    <>
      <span className={`block ${done ? 'text-faint line-through' : 'font-medium text-text'}`}>{task.title}</span>
      <span className="mt-0.5 flex flex-wrap gap-x-3 text-[0.8125rem] text-faint">
        {!done && <Due day={task.due} today={today} />}
        {!task.due && task.due_note && <span>{task.due_note}</span>}
        {people && <span>{people}</span>}
        {status === 'waiting' && <span className="font-medium text-warn-text">{task.status_note ?? 'Waiting'}</span>}
        {status === 'doing' && <span className="font-medium text-violet-text">Doing</span>}
      </span>
    </>
  );
  return (
    <li className="flex items-start gap-1 py-1.5 pl-1.5 pr-4">
      {mayChange ? (
        <button
          type="button" disabled={pending} onClick={() => set(done ? 'todo' : 'done', done ? undefined : task.status)} aria-pressed={done}
          aria-label={done ? `Open again: ${task.title}` : `Mark as done: ${task.title}`} className="group flex h-11 w-11 flex-none items-center justify-center"
        >
          <span className={`flex h-[22px] w-[22px] items-center justify-center rounded-[7px] border-2 transition-colors ${done ? 'border-good bg-good text-white' : 'border-line-2 text-transparent group-hover:border-violet group-hover:text-violet'}`}>
            <Check className="h-3.5 w-3.5" strokeWidth={3.2} />
          </span>
        </button>
      ) : (
        <span className="flex h-10 w-8 flex-none items-center justify-center">
          {done ? <Check className="h-4 w-4 text-good" strokeWidth={2.6} aria-label="Finished" /> : <span className={`h-2 w-2 rounded-full ${DOT[status] ?? DOT.todo}`} aria-hidden="true" />}
        </span>
      )}
      {onOpen ? <button type="button" onClick={onOpen} className="min-w-0 flex-1 py-2 text-left">{text}</button> : <Link href={`/tasks?open=${encodeURIComponent(task.id)}`} className="min-w-0 flex-1 py-2">{text}</Link>}
    </li>
  );
}
