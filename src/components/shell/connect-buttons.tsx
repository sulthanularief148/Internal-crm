'use client';

import { LoaderCircle } from 'lucide-react';
import { useState, useTransition } from 'react';
import { answerClaude } from '@/app/connect/actions';

export function ConnectButtons({ ask }: { ask: { client_id: string; redirect_uri: string; code_challenge: string; state: string | null; resource: string | null } }) {
  const [pending, start] = useTransition();
  const [problem, setProblem] = useState('');
  const send = (yes: boolean) => () =>
    start(async () => {
      try {
        const r = await answerClaude(ask, yes);
        if (r.ok && r.data) window.location.assign(r.data);
        else setProblem(r.ok ? 'That did not work. Try again' : r.message);
      } catch {
        setProblem('No connection. Try again in a moment');
      }
    });
  return (
    <div className="mt-6 space-y-2">
      <button type="button" className="btn btn-main w-full" onClick={send(true)} disabled={pending}>{pending && <LoaderCircle className="spin" />}Allow</button>
      <button type="button" className="btn btn-quiet w-full" onClick={send(false)} disabled={pending}>Not now</button>
      {problem && <p className="note note-bad" role="alert">{problem}</p>}
    </div>
  );
}
