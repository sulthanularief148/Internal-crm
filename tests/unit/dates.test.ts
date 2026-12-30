import { describe, expect, it } from 'vitest';
import { addDays, agoLabel, calendarLink, dayLabel, daysBetween, dueLabel, isDay, isTime, mondayOf, monthLabel, sinceLabel, timeLabel, todayIn } from '@/lib/dates';

describe('dates', () => {
  it('knows what day it is in India, not in London', () => {
    expect(todayIn('Asia/Kolkata', new Date('2026-12-29T19:00:00Z'))).toBe('2026-12-30');
    expect(todayIn('Asia/Kolkata', new Date('2026-12-29T18:00:00Z'))).toBe('2026-12-29');
  });

  it('accepts only real days and times', () => {
    expect(isDay('2026-02-28')).toBe(true);
    expect(isDay('2026-02-30')).toBe(false);
    expect(isDay('2026-13-01')).toBe(false);
    expect(isDay('29/12/2026')).toBe(false);
    expect(isTime('09:30')).toBe(true);
    expect(isTime('24:00')).toBe(false);
  });

  it('counts days across months and years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(daysBetween('2026-12-29', '2027-01-02')).toBe(4);
  });

  it('starts the week on Monday', () => {
    expect(mondayOf('2026-12-29')).toBe('2026-12-28');
    expect(mondayOf('2026-12-28')).toBe('2026-12-28');
    expect(mondayOf('2027-01-03')).toBe('2026-12-28');
  });

  it('writes days the short way and adds the year only when it differs', () => {
    expect(dayLabel('2026-12-29', '2026-12-30')).toBe('29 Dec');
    expect(dayLabel('2027-01-07', '2026-12-30')).toBe('7 Jan 2027');
    expect(monthLabel('2026-11')).toBe('Nov');
    expect(monthLabel('2026-11', true)).toBe('Nov 2026');
    expect(timeLabel('11:00')).toBe('11 am');
    expect(timeLabel('15:30')).toBe('3:30 pm');
    expect(timeLabel('00:05')).toBe('12:05 am');
  });

  it('says how late or how soon something is', () => {
    const today = '2026-12-29';
    expect(dueLabel('2026-12-29', today)).toEqual({ text: 'Today', tone: 'today' });
    expect(dueLabel('2026-12-28', today)).toEqual({ text: '1 day late', tone: 'late' });
    expect(dueLabel('2026-12-20', today)).toEqual({ text: '9 days late', tone: 'late' });
    expect(dueLabel('2026-12-30', today)).toEqual({ text: 'Tomorrow', tone: 'soon' });
    expect(dueLabel('2027-01-01', today)).toEqual({ text: 'Fri, 1 Jan', tone: 'soon' });
    expect(dueLabel('2027-01-20', today)).toEqual({ text: '20 Jan', tone: 'later' });
    expect(dueLabel(null, today)).toEqual({ text: 'No date', tone: 'none' });
  });

  it('makes a calendar link with the right local time', () => {
    const url = new URL(calendarLink({ title: 'Call Asha Traders', day: '2026-12-30', time: '11:00', details: 'About the site' }));
    expect(url.hostname).toBe('calendar.google.com');
    expect(url.searchParams.get('dates')).toBe('20261230T110000/20261230T113000');
    expect(url.searchParams.get('ctz')).toBe('Asia/Kolkata');
    const allDay = new URL(calendarLink({ title: 'Send plan', day: '2026-12-31', time: null }));
    expect(allDay.searchParams.get('dates')).toBe('20261231/20270101');
  });

  it('says how long ago something happened, by the day in India', () => {
    const now = new Date('2026-12-29T21:30:00Z'); // 3 am on 30 December in India
    expect(agoLabel('2026-12-29T21:25:00Z', now)).toBe('5 min ago');
    expect(sinceLabel('2026-12-29T19:00:00Z', now)).toBe('2 hours ago');
    expect(sinceLabel('2026-12-29T17:00:00Z', now)).toBe('Yesterday');
    expect(agoLabel('2026-12-29T17:00:00Z', now)).toBe('yesterday, 10:30 pm');
    expect(sinceLabel('2026-12-24T17:00:00Z', now)).toBe('24 Dec');
    expect(sinceLabel('not a date', now)).toBe('');
  });
});
