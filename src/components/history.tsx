import Link from 'next/link';
import { ArchiveRestore, Ban, Check, FileCheck, Import, Mail, MessageCircle, MoveRight, NotebookPen, PenLine, Phone, Plus, Trash2, Users, Vote } from 'lucide-react';
import type { ReactNode } from 'react';
import { addDays, dayLabel, longDayLabel, momentLabel, TIME_ZONE, todayIn } from '@/lib/dates';
import type { Activity } from '@/server/activity';

const ICON: Record<string, ReactNode> = {
  call: <Phone />, whatsapp: <MessageCircle />, email: <Mail />, meeting: <Users />, note: <NotebookPen />, stage: <MoveRight />, added: <Plus />, edited: <PenLine />,
  removed: <Trash2 />, restored: <ArchiveRestore />, proof: <FileCheck />, imported: <Import />, vote: <Vote />, cancelled: <Ban />, done: <Check />, published: <Check />,
};

const PAGE: Partial<Record<Activity['target_type'], (id: string) => string>> = {
  lead: (id) => `/pipeline/${id}`, entry: (id) => `/money/${id}`, project: (id) => `/projects/${id}`, task: (id) => `/tasks?open=${id}`, enquiry: (id) => `/enquiries/${id}`,
  decision: () => '/partners#decisions', partner: () => '/partners', week: () => '/weekly', subscriber: () => '/subscribers', file: () => '/money/receipts',
  post: (id) => (id.startsWith('draft-') ? `/blog/drafts/${id.slice(6)}` : `/blog/${id}`),
};

function dayName(day: string, today: string): string {
  if (day === today) return 'Today';
  if (day === addDays(today, -1)) return 'Yesterday';
  return longDayLabel(day) + (day.slice(0, 4) === today.slice(0, 4) ? '' : ` ${day.slice(0, 4)}`);
}

function parse(detail: string | null): { note?: string; edits?: { field: string; from: unknown; to: unknown }[]; reason?: string } {
  if (!detail) return {};
  try {
    const d = JSON.parse(detail) as unknown;
    if (Array.isArray(d)) return { edits: d.filter((x): x is { field: string; from: unknown; to: unknown } => !!x && typeof x === 'object' && 'field' in x) };
    const o = d as { note?: unknown; reason?: unknown };
    return { note: typeof o.note === 'string' ? o.note : undefined, reason: typeof o.reason === 'string' ? o.reason : undefined };
  } catch {
    return {};
  }
}

/** What happened, newest first, under the day it happened, or the day it was written down. */
export function History({ items, today, links, written }: { items: Activity[]; today: string; links?: boolean; written?: boolean }) {
  const days: { day: string; list: Activity[] }[] = [];
  for (const a of items) {
    const day = written ? todayIn(TIME_ZONE, new Date(a.at)) : a.on_date;
    const last = days[days.length - 1];
    if (last?.day === day) last.list.push(a);
    else days.push({ day, list: [a] });
  }
  return (
    <div className="space-y-6">
      {days.map(({ day, list }) => (
        <section key={`${day}-${list[0].id}`}>
          <h3 className="mb-1 !font-sans !text-[0.8125rem] !text-faint">{dayName(day, today)}</h3>
          <ul>
            {list.map((a) => {
              const { note, reason } = parse(a.detail);
              const page = links ? PAGE[a.target_type]?.(a.target_id) : undefined;
              const about = a.about && !a.summary.includes(a.about) ? a.about : null;
              const sameDay = todayIn(TIME_ZONE, new Date(a.at)) === a.on_date;
              return (
                <li key={a.id} className="flex gap-3 py-2">
                  <span className="mt-px flex h-8 w-8 flex-none items-center justify-center rounded-full bg-soft text-violet-text [&>svg]:h-4 [&>svg]:w-4" aria-hidden="true">{ICON[a.kind] ?? <PenLine />}</span>
                  <div className="min-w-0 flex-1 pt-1">
                    {about && <p className="font-semibold text-text">{page ? <Link href={page} className="hover:underline hover:underline-offset-3">{about}</Link> : about}</p>}
                    <p className="text-text">{page && !about ? <Link href={page} className="hover:underline hover:underline-offset-3">{a.summary}</Link> : a.summary}</p>
                    {(note || reason) && <p className="prose-text mt-1 rounded-xl bg-soft px-3.5 py-2.5">{note ?? reason}</p>}
                    <p className="mt-0.5 text-[0.8125rem] text-faint">{a.actor}, {sameDay ? momentLabel(a.at).split(', ').pop() : written ? `for ${dayLabel(a.on_date, today)}` : `written ${dayLabel(todayIn(TIME_ZONE, new Date(a.at)), today)}`}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
