'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Building2, Camera, FolderUp, IndianRupee, ListChecks, PhoneCall } from 'lucide-react';
import { useEffect, useState } from 'react';
import { dropFiles } from '@/app/actions';
import { EntryForm } from '@/components/forms/entry-form';
import { LeadForm } from '@/components/forms/lead-form';
import { Waiting } from '@/components/forms/parts';
import { ProjectForm } from '@/components/forms/project-form';
import { TaskForm } from '@/components/forms/task-form';
import { TouchForm } from '@/components/forms/touch-form';
import { Drawer } from '@/components/ui/drawer';
import { ActionForm, Foot, Submit, Text } from '@/components/ui/form';
import { Photos } from '@/components/ui/photos';
import { toast } from '@/components/ui/toast';
import type { EntryKind } from '@/lib/ledger';
import type { Result } from '@/lib/result';
import type { ContactRule, TouchKind } from '@/lib/sales';
import { onAdd, type AddKind, type AddRequest } from './bus';
import { forgetChoices, useChoices } from './choices';
import { useMayChange } from './who';

const MENU: { kind: AddKind; label: string; text: string; icon: typeof Camera }[] = [
  { kind: 'bill', label: 'Bill', text: 'Take a photo and type the amount', icon: Camera },
  { kind: 'touch', label: 'Call or message', text: 'What happened, and what is next', icon: PhoneCall },
  { kind: 'lead', label: 'Company', text: 'Someone who may become a client', icon: Building2 },
  { kind: 'task', label: 'Task', text: 'Something a person has to do', icon: ListChecks },
  { kind: 'money', label: 'Other money', text: 'From a client, between partners, capital', icon: IndianRupee },
  { kind: 'files', label: 'Receipts for later', text: 'Keep them now, match them to a bill later', icon: FolderUp },
];

const TITLE: Record<AddKind, string> = {
  menu: 'Add', bill: 'Add a bill', touch: 'Log a call or message', lead: 'New company', task: 'New task', project: 'New project', money: 'Add money', files: 'Keep receipts for later',
};

/** The one drawer that every "add" button opens, on every page. */
export function QuickAdd() {
  const mayChange = useMayChange();
  const [req, setReq] = useState<AddRequest | null>(null);
  const router = useRouter();
  const path = usePathname();
  // A company that is already chosen brings everything its form needs.
  const lead = req?.kind === 'touch' ? req.preset : undefined;
  const ready = !!lead?.id;
  const needs = req !== null && req.kind !== 'files' && !ready;
  const { choices, failed, retry } = useChoices(needs);

  useEffect(() => onAdd(setReq), []);

  // The shortcuts on the phone's home screen open the panel at "/?add=bill".
  useEffect(() => {
    const kind = new URLSearchParams(window.location.search).get('add') as AddKind | null;
    if (!kind || !(kind in TITLE)) return;
    window.history.replaceState(null, '', window.location.pathname);
    const t = setTimeout(() => (mayChange ? setReq({ kind }) : toast('You can look at everything here. Only the owner can add things')), 0);
    return () => clearTimeout(t);
  }, [path, mayChange]);

  const close = () => setReq(null);
  const open = (href: string) => ({ label: 'Open', run: () => router.push(href) });
  const done = (href?: (id: string) => string) => (r: Extract<Result, { ok: true }>) => {
    forgetChoices();
    close();
    if (r.message && href && r.id) toast(r.message, open(href(r.id)));
  };
  const p = req?.preset ?? {};

  return (
    <Drawer open={req !== null} onClose={close} title={ready ? `Log: ${lead.company}` : req ? TITLE[req.kind] : ''}>
      {req?.kind === 'menu' && (
        <ul className="-mx-2">
          {MENU.map(({ kind, label, text, icon: Icon }) => (
            <li key={kind}>
              <button type="button" className="flex min-h-16 w-full items-center gap-4 rounded-2xl px-3 py-2 text-left hover:bg-soft" onClick={() => setReq({ kind })}>
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-violet-soft text-violet-text"><Icon className="h-5 w-5" strokeWidth={1.9} /></span>
                <span>
                  <span className="block font-semibold text-text">{label}</span>
                  <span className="block text-sm text-faint">{text}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {req?.kind === 'files' && (
        <ActionForm action={dropFiles} onDone={done()} className="space-y-5">
          <Photos name="photo" label="Photos, screenshots or PDFs" max={6} />
          <Text name="title" label="What is it?" optional placeholder="Payment screenshot for the domain" />
          <Foot><Submit>Keep in Receipts</Submit></Foot>
        </ActionForm>
      )}
      {needs && req.kind !== 'menu' && !choices && <Waiting failed={failed} retry={retry} />}
      {ready && (
        <TouchForm
          key={`${lead.id}-${lead.kind}`} kind={(lead.kind as TouchKind) ?? 'call'} onDone={done()}
          lead={{ id: lead.id!, stage: lead.stage ?? '', contact_rule: (lead.contact_rule as ContactRule) ?? 'ok', rule_note: lead.rule_note }}
        />
      )}
      {choices && !ready && (
        <>
          {(req?.kind === 'bill' || req?.kind === 'money') && (
            <EntryForm
              choices={choices} kind={(p.kind as EntryKind) ?? (req.kind === 'bill' ? 'cost' : 'client')} fixed={req.kind === 'bill'} preset={p} fileId={p.file_id}
              onDone={done((no) => `/money/${no}`)}
            />
          )}
          {req?.kind === 'lead' && <LeadForm choices={choices} onDone={done((id) => `/pipeline/${id}`)} />}
          {req?.kind === 'touch' && <TouchForm leads={choices.leads} onDone={done()} />}
          {req?.kind === 'task' && <TaskForm choices={choices} preset={p} onDone={done()} />}
          {req?.kind === 'project' && <ProjectForm choices={choices} preset={p} onDone={done((id) => `/projects/${id}`)} />}
        </>
      )}
    </Drawer>
  );
}
