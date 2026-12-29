import type { Metadata } from 'next';
import { WeekBars } from '@/components/charts/simple';
import { AddButton } from '@/components/shell/add-button';
import { Page, Part } from '@/components/shell/page';
import { EditTargets, EditWeek } from '@/components/weekly/week-tools';
import { addDays, dayLabel, mondayOf, todayIn } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { plural, share } from '@/lib/words';
import { can } from '@/server/actor';
import { readTargets, type Targets } from '@/server/settings';
import { withUser } from '@/server/session';
import { actorOf } from '@/server/users';
import { firstWeek, listWeeks } from '@/server/weeks';

export const metadata: Metadata = { title: 'Weekly numbers' };

const SHOWN = [['touches', 'Contacts', 'Calls, WhatsApp messages and emails sent'], ['conversations', 'Conversations', 'Someone answered or talked with us'], ['meetings', 'Meetings', 'In person, on a call or on video'], ['proposals', 'Proposals', 'Sent with a price']] as const;

export default async function WeeklyPage() {
  const [user, [all, first, targets]] = await withUser(() => Promise.all([listWeeks(12), firstWeek(), readTargets()]));
  const today = todayIn();
  const monday = mondayOf(today);
  const now = all[all.length - 1];
  // At least four weeks, so one lonely bar does not fill the whole chart.
  const from = first && first > all[0].week ? [first, addDays(monday, -21)].sort()[0] : first ? all[0].week : addDays(monday, -21);
  const weeks = all.filter((w) => w.week >= from);
  const left = targets.touches - now.touches;
  const days = 7 - Math.round((Date.parse(today) - Date.parse(monday)) / 86_400_000);
  const title = targets.touches && left <= 0 ? `The contact target for this week is met, with ${now.touches} contacts.` : `${now.touches} of ${targets.touches} contacts this week, with ${plural(days, 'day')} left.`;
  const t = (k: string) => targets[k as keyof Targets] ?? 0;

  return (
    <Page
      before={`Week of ${dayLabel(monday)}`} title={title}
      actions={<><AddButton kind="touch">Log a call or message</AddButton>{can(actorOf(user), 'setup') && <EditTargets targets={targets} />}</>}
      band={
        <dl className="grid max-w-5xl grid-cols-2 gap-x-8 gap-y-5 lg:grid-cols-4">
          {SHOWN.map(([k, name]) => (
            <div key={k}>
              <dt className="text-sm font-medium text-on-ink-2">{name}</dt>
              <dd>
                <span className="num font-head text-2xl font-semibold tracking-[-0.02em] text-white">{now[k]}</span>
                {t(k) > 0 && <span className="num text-sm text-on-ink-2"> of {t(k)}</span>}
                <span className="mt-2 block h-2 rounded-full bg-ink-2"><span className="block h-full rounded-full" style={{ width: now[k] ? `max(${share(now[k], Math.max(t(k), 1))}%, 4px)` : 0, background: t(k) && now[k] >= t(k) ? '#2fb67c' : '#a66bff' }} /></span>
              </dd>
            </div>
          ))}
        </dl>
      }
    >
      <div className="space-y-12">
        <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
          {SHOWN.map(([k, name, what]) => (
            <Part key={k} title={name} aside={t(k) > 0 && <span className="key key-line">Target {t(k)}</span>}>
              <p className="-mt-2 mb-4 text-sm text-faint">{what}</p>
              <WeekBars name={name} weeks={weeks.map((w) => ({ week: w.week, n: w[k] }))} target={t(k)} />
            </Part>
          ))}
        </div>

        <Part title="Week by week">
          <div className="board overflow-x-auto">
            <table className="table">
              <thead><tr><th>Week of</th><th className="r">Contacts</th><th className="r">Conversations</th><th className="r">Meetings</th><th className="r">Proposals</th><th className="r">Wins</th><th className="r">Signed</th><th><span className="sr-only">Change</span></th></tr></thead>
              <tbody>
                {[...weeks].reverse().map((w) => (
                  <tr key={w.week}>
                    <th scope="row" className="!border-b !text-[0.875rem] !text-text">{dayLabel(w.week, today)}{w.note && <span className="block max-w-[22rem] whitespace-normal text-[0.8125rem] font-normal text-faint">{w.note}</span>}</th>
                    {(['touches', 'conversations', 'meetings', 'proposals', 'wins'] as const).map((k) => <td key={k} className="r" data-tip={w.typed.includes(k) ? `Typed in by hand\n${w.counted[k]} counted in the panel` : undefined}>{w[k]}{w.typed.includes(k) && w[k] !== w.counted[k] ? <span className="text-faint">*</span> : ''}</td>)}
                    <td className="r">{w.signed_paise ? rupees(w.signed_paise) : ''}</td>
                    <td className="r"><EditWeek week={w} className="btn btn-quiet btn-icon btn-sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {weeks.some((w) => w.typed.some((k) => w[k] !== w.counted[k])) && <p className="hint">* Typed in by hand, for work done outside the panel.</p>}
        </Part>
      </div>
    </Page>
  );
}
