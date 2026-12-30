import Link from 'next/link';
import { dayLabel } from '@/lib/dates';
import { wholeTicks } from '@/lib/scale';
import { Bar, Plot } from './frame';

/** How far along something is towards its target. */
export function Meter({ label, value, target, unit }: { label: string; value: number; target: number; unit?: string }) {
  const done = target > 0 && value >= target;
  return (
    <div data-tip={target > 0 ? `${value} of ${target} ${unit ?? label.toLowerCase()} this week` : undefined}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="num"><b>{value}</b>{target > 0 && <span className="text-faint"> of {target}</span>}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-soft">
        <div className="h-full rounded-full" style={{ width: value ? `max(${Math.min(100, (value / Math.max(target, value, 1)) * 100)}%, 4px)` : 0, background: done ? 'var(--good)' : 'var(--violet)' }} />
      </div>
    </div>
  );
}

export interface ListBar {
  name: string;
  value: number;
  label: string;
  detail?: string;
  href?: string;
}

/** Longest first, names beside the bars, so no legend is needed. */
export function BarList({ items, color = 'var(--violet)' }: { items: ListBar[]; color?: string }) {
  const top = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="space-y-3">
      {items.map((i) => {
        const inside = (
          <>
            <span className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-text">{i.name}</span>
              <span className="num flex-none font-medium text-text">{i.label}</span>
            </span>
            <span className="mt-1.5 block h-2.5"><span className="mark block h-full rounded-r-[4px]" style={{ width: `max(${(i.value / top) * 100}%, 3px)`, background: color }} data-tip={i.detail ? `${i.name}\n${i.detail}` : undefined} /></span>
          </>
        );
        return <li key={i.name}>{i.href ? <Link href={i.href} className="-mx-2 block rounded-lg px-2 py-0.5 hover:bg-soft">{inside}</Link> : inside}</li>;
      })}
    </ul>
  );
}

/** One measure week by week, with the target as a dashed line. */
export function WeekBars({ name, weeks, target }: { name: string; weeks: { week: string; n: number }[]; target: number }) {
  const max = Math.max(target, ...weeks.map((w) => w.n));
  const ticks = wholeTicks(max, 3);
  const top = ticks[ticks.length - 1];
  const every = Math.ceil(weeks.length / 6);
  return (
    <div className="relative">
      <Plot
        ticks={ticks} format={String} height={132} label={`${name} by week, target ${target}`}
        labels={weeks.map((w, i) => <span key={w.week} className="min-w-0 flex-1 whitespace-nowrap text-center">{(weeks.length - 1 - i) % every === 0 ? dayLabel(w.week) : ''}</span>)}
      >
        {weeks.map((w, i) => (
          <span key={w.week} className="flex h-full flex-1 items-end justify-center px-[2px]">
            <span className="flex h-full w-full max-w-6 items-end">
              <Bar value={w.n} top={top} color={i === weeks.length - 1 ? 'var(--violet)' : 'var(--s1)'} tip={`Week of ${dayLabel(w.week)}\n${w.n} of ${target}`} />
            </span>
          </span>
        ))}
        {target > 0 && <span className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-faint" style={{ bottom: `${(target / top) * 100}%` }} aria-hidden="true" />}
      </Plot>
    </div>
  );
}

/** A count for every day, for example blog readers. */
export function DayBars({ days, unit, label }: { days: { day: string; n: number }[]; unit: [string, string]; label: string }) {
  const ticks = wholeTicks(Math.max(...days.map((d) => d.n), 1), 3);
  const top = ticks[ticks.length - 1];
  return (
    <Plot
      ticks={ticks} format={String} height={150} label={label}
      // The last name ends at the edge, so it never makes a phone scroll sideways.
      labels={days.map((d, i) => <span key={d.day} className={`flex min-w-0 flex-1 whitespace-nowrap ${i === days.length - 1 ? 'justify-end' : 'justify-center'}`}>{(days.length - 1 - i) % 7 === 0 ? dayLabel(d.day) : ''}</span>)}
    >
      {days.map((d) => (
        <span key={d.day} className="flex h-full flex-1 items-end justify-center px-px">
          <span className="flex h-full w-full max-w-5 items-end"><Bar value={d.n} top={top} color="var(--violet)" tip={`${dayLabel(d.day)}\n${d.n} ${d.n === 1 ? unit[0] : unit[1]}`} /></span>
        </span>
      ))}
    </Plot>
  );
}
