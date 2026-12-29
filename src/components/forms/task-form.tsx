'use client';

import { saveTask } from '@/app/actions';
import { ActionForm, Area, Choose, Day, Foot, Picks, Submit, Text } from '@/components/ui/form';
import type { Choices } from '@/components/shell/choices';
import type { Result } from '@/lib/result';
import { TASK_STATUS_LABEL, TASK_STATUSES } from '@/lib/sales';
import { More, PickOrType } from './parts';

export interface TaskValues {
  id: string;
  title: string;
  list: string;
  agent: string | null;
  who: string | null;
  due: string | null;
  due_note: string | null;
  status: string;
  status_note: string | null;
  result: string | null;
  lead_id: string | null;
  project_id: string | null;
}

export function TaskForm({
  task, choices, preset, onDone,
}: { task?: TaskValues; choices: Choices; preset?: Record<string, string | null | undefined>; onDone: (r: Extract<Result, { ok: true }>) => void }) {
  return (
    <ActionForm action={saveTask} onDone={onDone} hidden={{ id: task?.id }} className="space-y-4">
      <Area name="title" label="Task" rows={2} defaultValue={task?.title} placeholder="Order the LLP seal" />
      <Day name="due" label="Due" defaultValue={task?.due} optional={!task} />
      <PickOrType name="who" label="Who does it" options={choices.people} defaultValue={task?.who ?? (task ? null : preset?.who)} empty="Nobody yet" other="Another name" />
      {task && <Picks name="status" label="Status" options={TASK_STATUSES.map((s) => ({ value: s, label: TASK_STATUS_LABEL[s] }))} defaultValue={task.status} />}
      {task && <Text name="status_note" label="Waiting for" optional defaultValue={task.status_note ?? ''} />}
      {task && <Area name="result" label="Result" defaultValue={task.result} rows={2} />}
      <More open={!!task && !!(task.agent || task.lead_id || task.project_id)}>
        <PickOrType name="agent" label="In charge" options={choices.agents} defaultValue={task?.agent} empty="Nobody" other="Another role" placeholder="Finance Head" />
        <Picks name="list" label="List" options={[{ value: 'team', label: 'Team' }, { value: 'ca', label: 'For the accountant' }]} defaultValue={task?.list ?? preset?.list ?? 'team'} />
        <Choose name="lead_id" label="Company" options={choices.leads.map((l) => ({ value: l.id, label: l.company }))} defaultValue={task?.lead_id ?? preset?.lead_id} empty="None" />
        <Choose name="project_id" label="Project" options={choices.projects.map((p) => ({ value: p.id, label: p.name }))} defaultValue={task?.project_id ?? preset?.project_id} empty="None" />
        <Text name="due_note" label="Due, in words" optional defaultValue={task?.due_note ?? ''} placeholder="After the bank account opens" />
      </More>
      <Foot><Submit>{task ? 'Save changes' : 'Add task'}</Submit></Foot>
    </ActionForm>
  );
}
