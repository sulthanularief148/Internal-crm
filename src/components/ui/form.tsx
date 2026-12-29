'use client';

import { LoaderCircle } from 'lucide-react';
import { createContext, useContext, useEffect, useId, useRef, useState, useTransition, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import type { Result } from '@/lib/result';
import { addDays, dayLabel, isDay, mondayOf, todayIn, weekdayLabel } from '@/lib/dates';
import { toast } from './toast';

const FormState = createContext<{ errors: Record<string, string>; pending: boolean }>({ errors: {}, pending: false });
export const useFormState = () => useContext(FormState);

export type Action = (form: FormData) => Promise<Result>;

/**
 * Sends a form to the server and shows what came back. What was typed stays
 * in place when something needs fixing.
 */
export function ActionForm({
  action, onDone, children, className, quiet, hidden,
}: { action: Action; onDone?: (r: Extract<Result, { ok: true }>) => void; children: ReactNode; className?: string; quiet?: boolean; hidden?: Record<string, string | null | undefined> }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [pending, start] = useTransition();
  const ref = useRef<HTMLFormElement>(null);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    start(async () => {
      let r: Result;
      try {
        r = await action(data);
      } catch {
        r = { ok: false, message: 'No connection. What you typed is still here, so try again in a moment', at: 0 };
      }
      if (r.ok) {
        setErrors({});
        setMessage('');
        if (r.message && !quiet) toast(r.message);
        onDone?.(r);
      } else {
        setErrors(r.fields ?? {});
        setMessage(r.message);
      }
    });
  }

  // Takes the person to the first thing that needs fixing.
  useEffect(() => {
    if (!message) return;
    const el = ref.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]') ?? ref.current?.querySelector<HTMLElement>('[role="alert"]');
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) el.focus({ preventScroll: true });
  }, [message, errors]);

  return (
    <FormState.Provider value={{ errors, pending }}>
      <form ref={ref} onSubmit={submit} className={className} noValidate>
        {Object.entries(hidden ?? {}).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
        {children}
        {message && !Object.keys(errors).length && (
          <p className="note note-bad mt-4" role="alert">{message}</p>
        )}
      </form>
    </FormState.Provider>
  );
}

export function Submit({ children, className = 'btn btn-main', name, value, disabled }: { children: ReactNode; className?: string; name?: string; value?: string; disabled?: boolean }) {
  const { pending } = useFormState();
  return (
    <button type="submit" className={className} disabled={pending || disabled} name={name} value={value}>
      {pending && <LoaderCircle className="spin" />}
      {children}
    </button>
  );
}

/** The bar with the save button that stays in reach at the foot of a drawer. */
export function Foot({ children }: { children: ReactNode }) {
  return <div className="drawer-foot">{children}</div>;
}

interface Base {
  name: string;
  label: string;
  hint?: ReactNode;
  optional?: boolean;
}

function Shell({ id, name, label, hint, optional, children }: Base & { id: string; children: ReactNode }) {
  const { errors } = useFormState();
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
        {optional && <span className="font-normal text-faint"> (optional)</span>}
      </label>
      {children}
      {errors[name] ? <p id={`${id}-e`} className="error" role="alert">{errors[name]}</p> : hint ? <p id={`${id}-h`} className="hint">{hint}</p> : null}
    </div>
  );
}

export function Text({ name, label, hint, optional, className = '', suggest, ...rest }: Base & { suggest?: string[] } & Omit<InputHTMLAttributes<HTMLInputElement>, 'name'>) {
  const id = useId();
  const { errors } = useFormState();
  return (
    <Shell {...{ id, name, label, hint, optional }}>
      <input
        id={id} name={name} className={`input ${className}`} autoComplete="off" list={suggest?.length ? `${id}-l` : undefined}
        aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${id}-e` : hint ? `${id}-h` : undefined} {...rest}
      />
      {suggest?.length ? <datalist id={`${id}-l`}>{suggest.map((s) => <option key={s} value={s} />)}</datalist> : null}
    </Shell>
  );
}

export function Area({ name, label, hint, optional, defaultValue, rows = 3, placeholder }: Base & { defaultValue?: string | null; rows?: number; placeholder?: string }) {
  const id = useId();
  const { errors } = useFormState();
  return (
    <Shell {...{ id, name, label, hint, optional }}>
      <textarea id={id} name={name} rows={rows} className="input" defaultValue={defaultValue ?? ''} placeholder={placeholder} aria-invalid={errors[name] ? true : undefined} />
    </Shell>
  );
}

export type Option = { value: string; label: string };

export function Choose({ name, label, hint, optional, options, defaultValue, empty, onChange, value }: Base & { options: Option[]; defaultValue?: string | null; empty?: string; value?: string; onChange?: (v: string) => void }) {
  const id = useId();
  const { errors } = useFormState();
  return (
    <Shell {...{ id, name, label, hint, optional }}>
      <select
        id={id} name={name} className="input" aria-invalid={errors[name] ? true : undefined}
        {...(value !== undefined ? { value } : { defaultValue: defaultValue ?? '' })} onChange={(e) => onChange?.(e.target.value)}
      >
        {empty !== undefined && <option value="">{empty}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Shell>
  );
}

/** A few choices as buttons, so a thumb can hit them without opening a list. */
export function Picks({
  name, label, options, defaultValue, value, onChange, hint, none,
}: { name: string; label?: string; options: (Option & { icon?: ReactNode })[]; defaultValue?: string | null; value?: string; onChange?: (v: string) => void; hint?: ReactNode; none?: string }) {
  const { errors } = useFormState();
  const list = none !== undefined ? [{ value: '', label: none } as Option & { icon?: ReactNode }, ...options] : options;
  return (
    <fieldset data-invalid={errors[name] ? true : undefined}>
      {label && <legend className="label">{label}</legend>}
      <div className="flex flex-wrap gap-2">
        {list.map((o) => (
          <label key={o.value} className="pick">
            <input
              type="radio" name={name} value={o.value}
              {...(value !== undefined ? { checked: value === o.value } : { defaultChecked: (defaultValue ?? (none !== undefined ? '' : null)) === o.value })}
              onChange={() => onChange?.(o.value)}
            />
            {o.icon}
            {o.label}
          </label>
        ))}
      </div>
      {errors[name] ? <p className="error" role="alert">{errors[name]}</p> : hint ? <p className="hint">{hint}</p> : null}
    </fieldset>
  );
}

/** A day, with the likely ones one tap away. */
export function Day({ name, label, defaultValue, quick = 'next', hint, optional }: Base & { defaultValue?: string | null; quick?: 'next' | 'past' | 'none' }) {
  const id = useId();
  const { errors } = useFormState();
  const [value, setValue] = useState(defaultValue ?? '');
  const today = todayIn();
  const monday = addDays(mondayOf(today), 7);
  const ideas =
    quick === 'next'
      ? [['Today', today], ['Tomorrow', addDays(today, 1)], ['In 3 days', addDays(today, 3)], ['Next Monday', monday]]
      : quick === 'past'
        ? [['Today', today], ['Yesterday', addDays(today, -1)]]
        : [];
  return (
    <Shell {...{ id, name, label, optional, hint: hint ?? (isDay(value) ? `${weekdayLabel(value)}, ${dayLabel(value)}` : undefined) }}>
      <div className="flex flex-wrap items-center gap-2">
        <input id={id} name={name} type="date" className="input w-44 flex-none" value={value} onChange={(e) => setValue(e.target.value)} aria-invalid={errors[name] ? true : undefined} />
        {ideas.map(([text, day]) => (
          <button key={text} type="button" className="pick" aria-pressed={value === day} onClick={() => setValue(value === day ? '' : day)}>{text}</button>
        ))}
      </div>
    </Shell>
  );
}

export function Money({ name, label, big, defaultValue, hint, optional, autoFocus, onValue }: Base & { big?: boolean; defaultValue?: string; autoFocus?: boolean; onValue?: (text: string) => void }) {
  const id = useId();
  const { errors } = useFormState();
  return (
    <Shell {...{ id, name, label, hint, optional }}>
      <div className="relative">
        <span className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint ${big ? 'font-head text-2xl font-semibold' : ''}`} aria-hidden="true">₹</span>
        <input
          id={id} name={name} inputMode="decimal" autoComplete="off" autoFocus={autoFocus} defaultValue={defaultValue} placeholder="0"
          className={`input num ${big ? 'input-big pl-10' : 'pl-8'}`} aria-invalid={errors[name] ? true : undefined}
          aria-describedby={errors[name] ? `${id}-e` : hint ? `${id}-h` : undefined} onChange={(e) => onValue?.(e.target.value)}
        />
      </div>
    </Shell>
  );
}
