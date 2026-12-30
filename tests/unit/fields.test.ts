import { describe, expect, it } from 'vitest';
import { Fields, PanelError } from '@/lib/fields';

describe('Fields', () => {
  it('reads and tidies values', () => {
    const f = new Fields({ company: '  Asha Traders ', fit: '4', next_date: '2026-12-30', next_time: '11:00', amount: '1,250.50', share: '12.5%', done: 'on' });
    expect(f.text('company', { label: 'Company', required: true })).toBe('Asha Traders');
    expect(f.int('fit', { label: 'Fit', min: 1, max: 5 })).toBe(4);
    expect(f.day('next_date', { label: 'Date' })).toBe('2026-12-30');
    expect(f.time('next_time', { label: 'Time' })).toBe('11:00');
    expect(f.money('amount', { label: 'Amount' })).toBe(125_050);
    expect(f.percent('share', { label: 'Share' })).toBe(1250);
    expect(f.flag('done')).toBe(true);
    expect(() => f.done()).not.toThrow();
  });

  it('tells a cleared field from one that was not sent', () => {
    const f = new Fields({ notes: '' });
    expect(f.text('notes', { label: 'Notes' })).toBeNull();
    expect(f.text('city', { label: 'City' })).toBeUndefined();
  });

  it('collects every problem in plain words', () => {
    const f = new Fields({ company: '', fit: '9', next_date: '30/12/2026', amount: 'five', stage: 'Maybe' });
    f.text('company', { label: 'Company', required: true });
    f.int('fit', { label: 'Fit', min: 1, max: 5 });
    f.day('next_date', { label: 'Next date' });
    f.money('amount', { label: 'Amount' });
    f.choice('stage', ['New', 'Won'], { label: 'Stage' });
    try {
      f.done();
      expect.unreachable();
    } catch (err) {
      const e = err as PanelError;
      expect(e).toBeInstanceOf(PanelError);
      expect(e.status).toBe(400);
      expect(Object.keys(e.fields!)).toEqual(['company', 'fit', 'next_date', 'amount', 'stage']);
      expect(e.fields!.company).toBe('Company is needed');
      expect(e.fields!.stage).toContain('New, Won');
    }
  });

  it('asks for a required field on create but not on an update that leaves it out', () => {
    const create = new Fields({}, { partial: false });
    create.text('company', { label: 'Company', required: true });
    expect(() => create.done()).toThrow('Company is needed');
    const update = new Fields({ notes: 'x' }, { partial: true });
    expect(update.text('company', { label: 'Company', required: true })).toBeUndefined();
    expect(() => update.done()).not.toThrow();
  });

  it('refuses text that is too long and values that are not text', () => {
    const f = new Fields({ company: 'x'.repeat(300), city: { $gt: '' } as unknown as string });
    f.text('company', { label: 'Company', max: 255 });
    f.text('city', { label: 'City' });
    expect(() => f.done()).toThrow();
    expect(Object.keys(f.errors)).toEqual(['company', 'city']);
  });

  it('only accepts web links for links', () => {
    const f = new Fields({ a: 'example.com/x', b: 'javascript:alert(1)', c: 'https://example.com' });
    expect(f.link('a', { label: 'Website' })).toBe('https://example.com/x');
    f.link('b', { label: 'Website' });
    expect(f.link('c', { label: 'Website' })).toBe('https://example.com');
    expect(Object.keys(f.errors)).toEqual(['b']);
  });
});
