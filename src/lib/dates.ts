/**
 * Days are plain "2026-12-29" text and times are "11:00", both in the team's
 * own time zone. Moments (when something was saved) are UTC ISO text.
 */

export const TIME_ZONE = 'Asia/Kolkata';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function todayIn(zone: string = TIME_ZONE, now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function utc(day: string): Date {
  return new Date(`${day}T00:00:00Z`);
}

export function isDay(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = utc(v);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export function isTime(v: unknown): v is string {
  return typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
}

export function addDays(day: string, n: number): string {
  const d = utc(day);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((utc(to).getTime() - utc(from).getTime()) / 86_400_000);
}

export function mondayOf(day: string): string {
  const w = utc(day).getUTCDay();
  return addDays(day, w === 0 ? -6 : 1 - w);
}

/** "29 Dec", or "7 Jan 2027" when it is not the current year. */
export function dayLabel(day: string, today: string = todayIn()): string {
  const [y, m, d] = day.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}${day.slice(0, 4) === today.slice(0, 4) ? '' : ` ${y}`}`;
}

export function weekdayLabel(day: string): string {
  return DAYS[utc(day).getUTCDay()];
}

export function longDayLabel(day: string): string {
  const full = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const [, m, d] = day.split('-').map(Number);
  return `${full[utc(day).getUTCDay()]} ${d} ${months[m - 1]}`;
}

export function monthLabel(month: string, withYear = false): string {
  const [y, m] = month.split('-').map(Number);
  return `${MONTHS[m - 1]}${withYear ? ` ${y}` : ''}`;
}

export function timeLabel(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`;
}

export type DueTone = 'late' | 'today' | 'soon' | 'later' | 'none';

export function dueLabel(day: string | null | undefined, today: string = todayIn()): { text: string; tone: DueTone } {
  if (!day) return { text: 'No date', tone: 'none' };
  const n = daysBetween(today, day);
  if (n < 0) return { text: n === -1 ? '1 day late' : `${-n} days late`, tone: 'late' };
  if (n === 0) return { text: 'Today', tone: 'today' };
  if (n === 1) return { text: 'Tomorrow', tone: 'soon' };
  const [, m, d] = day.split('-').map(Number);
  if (n < 7) return { text: `${weekdayLabel(day)}, ${d} ${MONTHS[m - 1]}`, tone: 'soon' };
  return { text: n > 300 ? dayLabel(day, today) : `${d} ${MONTHS[m - 1]}`, tone: 'later' };
}

/** "just now", "5 min ago", "3 hours ago", then the day. */
export function agoLabel(iso: string, now: Date = new Date()): string {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return '';
  const min = Math.floor((now.getTime() - then.getTime()) / 60_000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const day = todayIn(TIME_ZONE, then);
  const today = todayIn(TIME_ZONE, now);
  if (day === today) {
    const h = Math.floor(min / 60);
    return h === 1 ? '1 hour ago' : `${h} hours ago`;
  }
  if (day === addDays(today, -1)) return `yesterday, ${clock(then)}`;
  return `${dayLabel(day, today)}, ${clock(then)}`;
}

function clock(at: Date): string {
  const hm = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hour12: false }).format(at);
  return timeLabel(hm);
}

export function momentLabel(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : `${dayLabel(todayIn(TIME_ZONE, d))}, ${clock(d)}`;
}

/** The same in few letters, for the end of a row: "5 min ago", "Yesterday", "24 Dec". */
export function sinceLabel(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const day = todayIn(TIME_ZONE, d);
  const today = todayIn(TIME_ZONE, now);
  if (day === today) return agoLabel(iso, now);
  return day === addDays(today, -1) ? 'Yesterday' : dayLabel(day, today);
}

/** A link that opens Google Calendar with the event filled in. */
export function calendarLink(e: { title: string; day: string; time: string | null; details?: string }): string {
  const compact = (day: string, minutes?: number) => {
    const date = day.replace(/-/g, '');
    if (minutes === undefined) return date;
    return `${date}T${String(Math.floor(minutes / 60)).padStart(2, '0')}${String(minutes % 60).padStart(2, '0')}00`;
  };
  let dates: string;
  if (e.time) {
    const [h, m] = e.time.split(':').map(Number);
    const start = h * 60 + m;
    const end = start + 30;
    dates = `${compact(e.day, start)}/${end < 1440 ? compact(e.day, end) : compact(addDays(e.day, 1), end - 1440)}`;
  } else {
    dates = `${compact(e.day)}/${compact(addDays(e.day, 1))}`;
  }
  const q = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates, ctz: TIME_ZONE });
  if (e.details) q.set('details', e.details);
  return `https://calendar.google.com/calendar/render?${q}`;
}
