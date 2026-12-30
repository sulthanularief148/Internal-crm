import { Check, Clock, X } from 'lucide-react';
import { Slip } from '@/components/files/slip';
import { dayLabel } from '@/lib/dates';
import { percentLabel } from '@/lib/money';
import { andList } from '@/lib/words';
import { tally, type Decision, type Partner } from '@/server/partners';
import { NoteAnswer, RemoveQuestion, VoteButtons } from './tools';

const STATE = { agreed: ['Agreed', 'chip-good'], refused: ['Not agreed', 'chip-bad'], open: ['Waiting', 'chip-warn'] } as const;

/** One question with everyone's answer, counted by profit share. "me" is the partner who may answer it here. */
export function DecisionCard({ d, partners, me, owner, today }: { d: Decision; partners: Partner[]; me: string | null; owner: boolean; today: string }) {
  const t = tally(d, partners);
  const [label, tone] = STATE[t.state];
  const mine = d.votes.find((v) => v.partner_id === me)?.vote;
  const needs = d.needs_bp === 5001 ? 'more than half' : percentLabel(d.needs_bp);
  const active = partners.filter((p) => p.active);
  const waiting = t.waiting.map((p) => p.name);
  return (
    <article className="board p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h3>{d.title}</h3>
        <span className={`chip flex-none ${tone}`}>{label}</span>
      </div>
      {d.detail && <p className="prose-text mt-1.5">{d.detail}</p>}

      <div className="mt-4">
        <div className="relative h-2.5 rounded-full bg-soft" role="img" aria-label={`Yes ${percentLabel(t.yes_bp)}, no ${percentLabel(t.no_bp)}, ${needs} needed`}>
          <span className="absolute inset-y-0 left-0 rounded-l-full" style={{ width: `${t.yes_bp / 100}%`, background: 'var(--good)', borderRadius: t.yes_bp === 10_000 ? 99 : undefined }} />
          <span className="absolute inset-y-0 right-0 rounded-r-full" style={{ width: `${t.no_bp / 100}%`, background: 'var(--bad)' }} />
          <span className="absolute -inset-y-1 w-0.5 rounded bg-text" style={{ left: `${Math.min(d.needs_bp, 10_000) / 100}%` }} aria-hidden="true" />
        </div>
        <p className="mt-2 text-sm"><b className="num">{percentLabel(t.yes_bp)}</b> said yes{t.no_bp ? <>, <b className="num">{percentLabel(t.no_bp)}</b> said no</> : ''}. It needs {needs}, counted by profit share.</p>
      </div>

      <ul className="mt-4 flex flex-wrap gap-1.5">
        {active.map((p) => {
          const v = d.votes.find((x) => x.partner_id === p.id);
          return (
            <li key={p.id} className={`chip ${v?.vote === 'yes' ? 'chip-good' : v?.vote === 'no' ? 'chip-bad' : ''}`} data-tip={v ? `${p.name} said ${v.vote}${v.how ? `\n${v.how}` : ''}` : `${p.name} has not answered yet`}>
              {v ? v.vote === 'yes' ? <Check /> : <X /> : <Clock />} {p.name}
              <span className="sr-only">{v ? ` said ${v.vote}` : ' has not answered'}</span>
            </li>
          );
        })}
      </ul>
      {d.files.length > 0 && <div className="mt-4 flex gap-2">{d.files.map((f, i) => <Slip key={f.id} files={d.files} at={i} />)}</div>}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        {me && (t.state === 'open' || !mine) ? <VoteButtons id={d.id} given={mine} /> : <span className="text-[0.8125rem] text-faint">Asked {dayLabel(d.asked_on, today)}{waiting.length ? `. No answer yet from ${andList(waiting)}` : ''}</span>}
        {owner && (
          <span className="flex items-center">
            <NoteAnswer id={d.id} title={d.title} label={waiting.length ? 'Write down an answer' : 'Change an answer'} partners={[...active].sort((a, b) => Number(waiting.includes(b.name)) - Number(waiting.includes(a.name)))} />
            <RemoveQuestion id={d.id} />
          </span>
        )}
      </div>
    </article>
  );
}
