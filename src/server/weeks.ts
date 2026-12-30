import 'server-only';
import { Fields, PanelError } from '@/lib/fields';
import { addDays, dayLabel, isDay, mondayOf, todayIn } from '@/lib/dates';
import { countWeek, type WeekCounts } from '@/lib/sales';
import { record, type Actor } from './actor';
import { assignments, now, query, tx } from './db';

interface SavedWeek {
  week: string;
  touches: number | null;
  conversations: number | null;
  meetings: number | null;
  proposals: number | null;
  wins: number | null;
  signed_paise: number | null;
  note: string | null;
}

export interface Week extends WeekCounts {
  /** The Monday it starts on. */
  week: string;
  signed_paise: number;
  note: string | null;
  /** What the panel counted by itself from logged calls and messages. */
  counted: WeekCounts;
  /** Which numbers were typed in by hand instead. */
  typed: (keyof WeekCounts)[];
}

const KEYS = ['touches', 'conversations', 'meetings', 'proposals', 'wins'] as const;

/**
 * Weekly numbers count themselves from what is logged. A number typed in by
 * hand wins over the count, for weeks before the panel or contacts made
 * outside it.
 */
export async function listWeeks(count = 12, until: string = todayIn()): Promise<Week[]> {
  const last = mondayOf(until);
  const first = addDays(last, -7 * (count - 1));
  const [saved, days] = await Promise.all([
    query<SavedWeek>('SELECT week, touches, conversations, meetings, proposals, wins, signed_paise, note FROM wf_weeks WHERE week >= ? AND week <= ?', [first, last]),
    query<{ on_date: string; kind: string; result: string | null; n: number }>(
      `SELECT on_date, kind, result, COUNT(*) n FROM wf_activity
       WHERE target_type = 'lead' AND kind IN ('call', 'whatsapp', 'email', 'meeting', 'stage') AND on_date >= ? AND on_date < ?
       GROUP BY on_date, kind, result`,
      [first, addDays(last, 7)],
    ),
  ]);
  const out: Week[] = [];
  for (let i = 0; i < count; i++) {
    const week = addDays(first, i * 7);
    const counted = countWeek(days.filter((d) => mondayOf(d.on_date) === week).map((d) => ({ ...d, n: Number(d.n) })));
    const s = saved.find((x) => x.week === week);
    const shown = { ...counted };
    const typed: (keyof WeekCounts)[] = [];
    for (const k of KEYS) {
      const v = s?.[k];
      if (v !== null && v !== undefined) {
        shown[k] = v;
        typed.push(k);
      }
    }
    out.push({ week, ...shown, signed_paise: s?.signed_paise ?? 0, note: s?.note ?? null, counted, typed });
  }
  return out;
}

/** The oldest week with anything in it, so charts do not start with empty weeks. */
export async function firstWeek(): Promise<string | null> {
  const rows = await query<{ d: string | null }>(
    `SELECT MIN(week) d FROM wf_weeks UNION ALL
     SELECT MIN(on_date) d FROM wf_activity WHERE target_type = 'lead' AND kind IN ('call', 'whatsapp', 'email', 'meeting')`,
  );
  const days = rows.map((r) => r.d).filter((d): d is string => !!d).sort();
  return days.length ? mondayOf(days[0]) : null;
}

export async function saveWeek(actor: Actor, week: string, input: Fields): Promise<void> {
  if (!isDay(week) || mondayOf(week) !== week) throw new PanelError('A week is named by its Monday, like 2026-12-28');
  const num = (key: keyof WeekCounts, label: string) => input.int(key, { label, min: 0, max: 100_000 });
  const v = {
    touches: num('touches', 'Contacts'),
    conversations: num('conversations', 'Conversations'),
    meetings: num('meetings', 'Meetings'),
    proposals: num('proposals', 'Proposals'),
    wins: num('wins', 'Wins'),
    signed_paise: input.money('signed', { label: 'Amount signed' }),
    note: input.text('note', { label: 'Note', max: 5000 }),
  };
  input.done();
  const set = assignments({ ...v, updated_at: now() });
  if (set.params.length < 2) return;
  await tx(async (db) => {
    await db.exec(`INSERT INTO wf_weeks SET week = ?, ${set.sql} ON DUPLICATE KEY UPDATE ${set.sql}`, [week, ...set.params, ...set.params]);
    await record(db, actor, { kind: 'edited', target_type: 'week', target_id: week, summary: `Typed in numbers for the week of ${dayLabel(week)}`, detail: v });
  });
}
