import { describe, expect, it } from 'vitest';
import { andList, count, dayLine, plural } from '@/lib/words';

describe('words', () => {
  it('writes small numbers as words', () => {
    expect([count(0), count(1), count(9), count(10), count(1234567)]).toEqual(['no', 'one', 'nine', '10', '12,34,567']);
    expect([plural(1, 'company', 'companies'), plural(12, 'task')]).toEqual(['one company', '12 tasks']);
    expect(andList(['a', 'b', 'c'])).toBe('a, b and c');
  });

  it('says what is for today, and what is late', () => {
    const none = { companies: 0, tasks: 0 };
    expect(dayLine({ companies: 10, tasks: 5 }, { companies: 33, tasks: 7 })).toBe('10 companies and five tasks for today. 40 more are late.');
    expect(dayLine({ companies: 1, tasks: 0 }, { companies: 0, tasks: 1 })).toBe('One company for today. One more is late.');
    expect(dayLine({ companies: 0, tasks: 2 }, none)).toBe('Two tasks for today.');
    expect(dayLine(none, { companies: 3, tasks: 0 })).toBe('Nothing new for today. Three companies are late.');
    expect(dayLine(none, { companies: 0, tasks: 1 })).toBe('Nothing new for today. One task is late.');
    expect(dayLine(none, none)).toBeNull();
    // Someone who just wrote to us is named first.
    expect(dayLine({ enquiries: 2, companies: 10, tasks: 5 }, { companies: 40, tasks: 0 })).toBe('Two new enquiries, 10 companies and five tasks for today. 40 more are late.');
    expect(dayLine({ enquiries: 1, companies: 0, tasks: 0 }, none)).toBe('One new enquiry for today.');
  });
});
