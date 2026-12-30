'use client';

import { Check, Search } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { useFormState, type Option } from '@/components/ui/form';
import { useChoices, type Choices } from '@/components/shell/choices';
import { RULE_LABEL, type ContactRule } from '@/lib/sales';

const NEW = '\u0000new';

/** A list of what is already in use, with room to type something new. */
export function PickOrType({
  name, label, options, defaultValue, empty = 'Choose', other = 'Something else', placeholder, hint, optional,
}: { name: string; label: string; options: string[]; defaultValue?: string | null; empty?: string; other?: string; placeholder?: string; hint?: ReactNode; optional?: boolean }) {
  const id = useId();
  const { errors } = useFormState();
  const start = defaultValue ?? '';
  const known = !start || options.includes(start);
  const [value, setValue] = useState(known ? start : NEW);
  const typing = value === NEW || !options.length;
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
        {optional && <span className="font-normal text-faint"> (optional)</span>}
      </label>
      {options.length > 0 && (
        <select id={id} name={typing ? undefined : name} className="input" value={value} onChange={(e) => setValue(e.target.value)} aria-invalid={!typing && errors[name] ? true : undefined}>
          <option value="">{empty}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
          <option value={NEW}>{other}</option>
        </select>
      )}
      {typing && (
        <input
          id={options.length ? undefined : id} name={name} className={`input ${options.length ? 'mt-2' : ''}`} defaultValue={known ? '' : start} placeholder={placeholder ?? 'Type it here'}
          aria-label={label} autoComplete="off" autoFocus={options.length > 0 && known} aria-invalid={errors[name] ? true : undefined}
        />
      )}
      {errors[name] ? <p className="error" role="alert">{errors[name]}</p> : hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

/** Finds one company among many by typing a part of its name. */
export function LeadPicker({ leads, name = 'id', defaultValue, onPick }: { leads: Choices['leads']; name?: string; defaultValue?: string | null; onPick?: (id: string) => void }) {
  const [picked, setPicked] = useState(defaultValue ?? '');
  const [q, setQ] = useState('');
  const { errors } = useFormState();
  const id = useId();
  const lead = leads.find((l) => l.id === picked);
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = leads.filter((l) => words.every((w) => `${l.company} ${l.city ?? ''}`.toLowerCase().includes(w))).slice(0, 6);
  if (lead) {
    return (
      <div>
        <span className="label">Company</span>
        <input type="hidden" name={name} value={lead.id} />
        <div className="flex items-center gap-3 rounded-xl bg-violet-soft px-3.5 py-2.5">
          <Check className="h-5 w-5 flex-none text-violet-text" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-text">{lead.company}</span>
            <span className="block truncate text-[0.8125rem] text-body">{[lead.stage, lead.city].filter(Boolean).join(', ')}</span>
          </span>
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => { setPicked(''); onPick?.(''); }}>Change</button>
        </div>
        {lead.contact_rule !== 'ok' && <RuleNote rule={lead.contact_rule} />}
      </div>
    );
  }
  return (
    <div>
      <label className="label" htmlFor={id}>Company</label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-faint" />
        <input id={id} className="input pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a part of the name" autoComplete="off" autoFocus aria-invalid={errors[name] ? true : undefined} />
      </div>
      {errors[name] && <p className="error" role="alert">{errors[name]}</p>}
      <ul className="rows mt-2 overflow-hidden rounded-xl border border-line">
        {found.map((l) => (
          <li key={l.id}>
            <button type="button" className="flex min-h-12 w-full items-center gap-3 px-3.5 py-2 text-left hover:bg-soft" onClick={() => { setPicked(l.id); onPick?.(l.id); }}>
              <span className="min-w-0 flex-1 truncate font-medium text-text">{l.company}</span>
              <span className="flex-none text-[0.8125rem] text-faint">{l.stage}</span>
            </button>
          </li>
        ))}
        {!found.length && <li className="px-3.5 py-3 text-sm text-faint">No company matches that.</li>}
      </ul>
    </div>
  );
}

export function RuleNote({ rule, why }: { rule: ContactRule; why?: string | null }) {
  if (rule === 'ok') return null;
  return (
    <p className={`note mt-3 ${rule === 'no_chase' ? 'note-warn' : 'note-bad'}`}>
      <b className="text-inherit">{RULE_LABEL[rule]}.</b>{' '}
      {why || (rule === 'no_chase' ? 'Reply if they write to you, but do not follow up.' : rule === 'no_mail' ? 'Calls are fine, emails are not.' : 'Leave this company alone.')}
    </p>
  );
}

/** Extra fields that most people never need, kept one tap away. */
export function More({ label = 'More details', children, open }: { label?: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group rounded-2xl border border-line">
      <summary className="flex min-h-12 items-center justify-between px-4 font-semibold text-text">
        {label}
        <svg viewBox="0 0 16 16" className="h-4 w-4 fill-none stroke-current stroke-2 transition-transform group-open:rotate-180" aria-hidden="true"><path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </summary>
      <div className="space-y-4 border-t border-line p-4">{children}</div>
    </details>
  );
}

/** Shown while the lists of names are on their way. */
export function Waiting({ failed, retry }: { failed: boolean; retry: () => void }) {
  if (failed) {
    return (
      <div className="note note-warn">
        No connection, so the lists did not load.
        <button type="button" className="ml-2 font-semibold underline underline-offset-2" onClick={retry}>Try again</button>
      </div>
    );
  }
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      {[44, 72, 44, 44].map((h, i) => <div key={i} className="skeleton" style={{ height: h }} />)}
    </div>
  );
}

/** Partners as buttons, with the bank account where money can sit there too. */
export function people(c: Choices, bank = false): Option[] {
  const list = c.partners.map((p) => ({ value: `partner:${p.id}`, label: p.name }));
  return bank ? [...list, { value: 'bank', label: 'WebFarm bank' }] : list;
}

/** Loads the lists of names a form needs, then shows the form. */
export function WithChoices({ children }: { children: (choices: Choices) => ReactNode }) {
  const { choices, failed, retry } = useChoices();
  return choices ? children(choices) : <Waiting failed={failed} retry={retry} />;
}
