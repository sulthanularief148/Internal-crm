'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';
import { acceptInvite, signIn } from '@/app/actions';
import { ActionForm, Submit, useFormState } from '@/components/ui/form';

export function Password({ name, label, auto, hint }: { name: string; label: string; auto: 'current-password' | 'new-password'; hint?: string }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const { errors } = useFormState();
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <input id={id} name={name} type={shown ? 'text' : 'password'} className="input pr-12" autoComplete={auto} aria-invalid={errors[name] ? true : undefined} />
        <button type="button" className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-faint hover:text-text" onClick={() => setShown(!shown)} aria-label={shown ? 'Hide password' : 'Show password'}>
          {shown ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
        </button>
      </div>
      {errors[name] ? <p className="error" role="alert">{errors[name]}</p> : hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

export function SignInForm({ next }: { next?: string }) {
  const id = useId();
  return (
    <ActionForm action={signIn} hidden={{ next }} className="space-y-4">
      <div>
        <label htmlFor={id} className="label">Email</label>
        <input id={id} name="email" type="email" inputMode="email" autoComplete="username" className="input" autoFocus />
      </div>
      <Password name="password" label="Password" auto="current-password" />
      <Submit className="btn btn-main !mt-6 w-full">Sign in</Submit>
    </ActionForm>
  );
}

export function InviteForm({ token, email }: { token: string; email: string }) {
  return (
    <ActionForm action={acceptInvite} hidden={{ token }} className="space-y-4">
      <div>
        <span className="label">Email</span>
        <p className="font-medium text-text">{email}</p>
        <input type="email" name="email" value={email} readOnly hidden autoComplete="username" />
      </div>
      <Password name="password" label="Choose a password" auto="new-password" hint="10 letters or more. A short sentence works well." />
      <Password name="again" label="Type it again" auto="new-password" />
      <Submit className="btn btn-main !mt-6 w-full">Save and open the panel</Submit>
    </ActionForm>
  );
}
