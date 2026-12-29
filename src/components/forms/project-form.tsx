'use client';

import { saveProject } from '@/app/actions';
import { ActionForm, Area, Choose, Day, Foot, Money, Picks, Submit, Text } from '@/components/ui/form';
import type { Choices } from '@/components/shell/choices';
import type { Result } from '@/lib/result';
import { PROJECT_STATUS_LABEL, PROJECT_STATUSES } from '@/lib/sales';
import { More } from './parts';

export interface ProjectValues {
  id: string;
  name: string;
  client: string | null;
  status: string;
  lead_id: string | null;
  price: string;
  worker_id: string | null;
  bringer_id: string | null;
  work_fee: string;
  bring_fee: string;
  url: string | null;
  started_on: string | null;
  due_on: string | null;
  notes: string | null;
}

export function ProjectForm({ project, choices, preset = {}, onDone }: { project?: ProjectValues; choices: Choices; preset?: Record<string, string | null | undefined>; onDone: (r: Extract<Result, { ok: true }>) => void }) {
  const partners = choices.partners.map((p) => ({ value: p.id, label: p.name }));
  const owner = choices.me.role === 'owner';
  return (
    <ActionForm action={saveProject} onDone={onDone} hidden={{ id: project?.id }} className="space-y-4">
      <Text name="name" label="Project" defaultValue={project?.name} placeholder="Website for the clinic" autoFocus={!project} />
      <Text name="client" label="Client" defaultValue={project?.client ?? preset.client ?? ''} />
      <Picks name="status" label="Status" options={PROJECT_STATUSES.map((s) => ({ value: s, label: PROJECT_STATUS_LABEL[s] }))} defaultValue={project?.status ?? 'active'} />
      <Money name="price" label="Agreed price" defaultValue={project?.price ?? ''} hint="The full price the client agreed to pay." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Day name="started_on" label="Start" quick="none" defaultValue={project?.started_on} optional />
        <Day name="due_on" label="Due" quick="none" defaultValue={project?.due_on} optional />
      </div>
      {owner && (
        <fieldset className="space-y-4 rounded-2xl bg-soft p-4">
          <legend className="sr-only">Partner fees</legend>
          <p className="text-sm">Fees are taken from what is left after the project&apos;s own bills. The rest belongs to WebFarm.</p>
          <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
            <Choose name="worker_id" label="Who does the work" options={partners} defaultValue={project?.worker_id} empty="Nobody yet" />
            <Text name="work_fee" label="Fee in %" inputMode="decimal" defaultValue={project?.work_fee ?? ''} placeholder="25" />
            <Choose name="bringer_id" label="Who brought the client" options={partners} defaultValue={project?.bringer_id} empty="Nobody yet" />
            <Text name="bring_fee" label="Fee in %" inputMode="decimal" defaultValue={project?.bring_fee ?? ''} placeholder="5" />
          </div>
        </fieldset>
      )}
      <More open={!!(project?.url || project?.notes || project?.lead_id || preset.lead_id)}>
        <Text name="url" label="Website" inputMode="url" defaultValue={project?.url ?? ''} />
        <Choose name="lead_id" label="Company in the pipeline" options={choices.leads.map((l) => ({ value: l.id, label: l.company }))} defaultValue={project?.lead_id ?? preset.lead_id} empty="None" />
        <Area name="notes" label="Notes" defaultValue={project?.notes} />
      </More>
      <Foot><Submit>{project ? 'Save changes' : 'Add project'}</Submit></Foot>
    </ActionForm>
  );
}
