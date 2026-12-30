'use client';

import { PenLine, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { removeProject } from '@/app/actions';
import { WithChoices } from '@/components/forms/parts';
import { ProjectForm, type ProjectValues } from '@/components/forms/project-form';
import { useMayChange } from '@/components/shell/who';
import { ConfirmButton } from '@/components/ui/confirm';
import { DrawerButton } from '@/components/ui/drawer';

export function EditProject({ project }: { project: ProjectValues }) {
  if (!useMayChange()) return null;
  return <DrawerButton label="Edit" icon={<PenLine />} title={`Edit ${project.name}`} className="btn">{(close) => <WithChoices>{(choices) => <ProjectForm project={project} choices={choices} onDone={close} />}</WithChoices>}</DrawerButton>;
}

export function RemoveProject({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  return (
    <ConfirmButton
      label="Remove this project" icon={<Trash2 />} className="btn btn-quiet btn-sm !text-bad-text" title={`Remove ${name}?`} yes="Remove"
      text="Use this only for a project added by mistake. A finished project can be marked as closed instead, so its history stays." run={() => removeProject(id)} onDone={() => router.push('/projects')}
    />
  );
}
