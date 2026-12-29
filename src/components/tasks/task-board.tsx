'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { removeTask } from '@/app/actions';
import { WithChoices } from '@/components/forms/parts';
import { TaskForm } from '@/components/forms/task-form';
import { openAdd } from '@/components/shell/bus';
import { ConfirmButton } from '@/components/ui/confirm';
import { Drawer } from '@/components/ui/drawer';
import { addDays, dayLabel, TIME_ZONE, todayIn } from '@/lib/dates';
import type { Task } from '@/server/tasks';
import { TaskRow } from './task-row';

interface Group { name: string; tasks: Task[]; late?: boolean }

function groups(tasks: Task[], today: string): Group[] {
  const open = tasks.filter((t) => t.status !== 'done' && t.status !== 'dropped');
  const waiting = open.filter((t) => t.status === 'waiting');
  const rest = open.filter((t) => t.status !== 'waiting');
  const week = addDays(today, 7);
  return [
    { name: 'Today', tasks: rest.filter((t) => t.due === today) },
    { name: 'Late', late: true, tasks: rest.filter((t) => t.due && t.due < today) },
    { name: 'In the next 7 days', tasks: rest.filter((t) => t.due && t.due > today && t.due <= week) },
    { name: 'Later', tasks: rest.filter((t) => t.due && t.due > week) },
    { name: 'No date', tasks: rest.filter((t) => !t.due) },
    { name: 'Waiting for someone else', tasks: waiting },
    { name: 'Finished', tasks: tasks.filter((t) => t.status === 'done' || t.status === 'dropped') },
  ].filter((g) => g.tasks.length);
}

/** Open tasks by how soon they are due. Tapping one opens it. */
export function TaskBoard({ tasks, today, start, mayRemove }: { tasks: Task[]; today: string; start?: string; mayRemove: boolean }) {
  const [open, setOpen] = useState<string | null>(start && tasks.some((t) => t.id === start) ? start : null);
  const task = tasks.find((t) => t.id === open);
  const close = () => {
    setOpen(null);
    // The address only names a task when a link opened it.
    const url = new URL(window.location.href);
    if (url.searchParams.has('open')) {
      url.searchParams.delete('open');
      window.history.replaceState(null, '', url);
    }
  };
  return (
    <>
      <div className="space-y-8">
        {groups(tasks, today).map((g) => (
          <section key={g.name}>
            <h2 className="mb-3 flex items-baseline gap-2">{g.name}<span className={`num text-sm font-medium ${g.late ? 'text-bad-text' : 'text-faint'}`}>{g.tasks.length}</span></h2>
            <ul className="board rows">{g.tasks.map((t) => <TaskRow key={t.id} task={t} today={today} onOpen={() => setOpen(t.id)} />)}</ul>
          </section>
        ))}
      </div>
      <Drawer open={!!task} onClose={close} title="Task">
        {task && (
          <>
            <WithChoices>{(choices) => <TaskForm key={task.id} task={task} choices={choices} onDone={close} />}</WithChoices>
            <div className="mt-6 flex items-center justify-between gap-3 text-[0.8125rem] text-faint">
              <span>Added {dayLabel(task.added_on, today)}{task.done_at ? `, finished ${dayLabel(todayIn(TIME_ZONE, new Date(task.done_at)), today)}` : ''}</span>
              {mayRemove && <ConfirmButton label="Remove" icon={<Trash2 />} className="btn btn-quiet btn-sm !text-bad-text" title="Remove this task?" text="Use this for a task added by mistake. A task you decided against can be marked as closed, so the reason stays." yes="Remove" run={() => removeTask(task.id)} onDone={close} />}
            </div>
          </>
        )}
      </Drawer>
    </>
  );
}

export function NewTask({ list, className = 'btn btn-main' }: { list?: string; className?: string }) {
  return <button type="button" className={className} onClick={() => openAdd({ kind: 'task', preset: { list } })}><Plus /> New task</button>;
}
