import { dueLabel, timeLabel } from '@/lib/dates';

/** "2 days late", "Today at 11 am", "Fri 2 Jan" */
export function Due({ day, time, today, className = '' }: { day: string | null; time?: string | null; today: string; className?: string }) {
  if (!day) return null;
  const { text, tone } = dueLabel(day, today);
  return (
    <time dateTime={time ? `${day}T${time}` : day} className={`num whitespace-nowrap text-[0.8125rem] ${tone === 'late' ? 'due-late' : tone === 'today' ? 'due-today' : 'text-faint'} ${className}`}>
      {text}{time && tone !== 'late' ? ` at ${timeLabel(time)}` : ''}
    </time>
  );
}
