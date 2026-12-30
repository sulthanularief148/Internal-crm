import { describe, expect, it } from 'vitest';
import { countWeek, isOpenStage, phoneLinks, webLink } from '@/lib/sales';

describe('phoneLinks', () => {
  it('makes call and WhatsApp links from the ways numbers are written', () => {
    expect(phoneLinks('98765 43210')).toEqual([{ label: '98765 43210', tel: 'tel:+919876543210', wa: 'https://wa.me/919876543210' }]);
    expect(phoneLinks('+91 98765-43210')).toEqual([{ label: '+91 98765-43210', tel: 'tel:+919876543210', wa: 'https://wa.me/919876543210' }]);
    expect(phoneLinks('09876543210')[0].tel).toBe('tel:+919876543210');
    expect(phoneLinks('+966 50 123 4567')[0]).toEqual({ label: '+966 50 123 4567', tel: 'tel:+966501234567', wa: 'https://wa.me/966501234567' });
    expect(phoneLinks('+65 9123 4567')[0].wa).toBe('https://wa.me/6591234567');
  });

  it('gives landlines a call link only', () => {
    expect(phoneLinks('04142 222333')).toEqual([{ label: '04142 222333', tel: 'tel:+914142222333', wa: null }]);
    expect(phoneLinks('+966 11 123 4567')[0].wa).toBeNull();
  });

  it('splits several numbers in one cell and skips words', () => {
    const links = phoneLinks('98765 43210 / 91234 56789, office 044-22223333');
    expect(links.map((l) => l.tel)).toEqual(['tel:+919876543210', 'tel:+919123456789', 'tel:+914422223333']);
    expect(phoneLinks('not listed')).toEqual([]);
    expect(phoneLinks(null)).toEqual([]);
  });

  it('keeps toll-free and short numbers as they are', () => {
    expect(phoneLinks('1800 123 4567')[0]).toEqual({ label: '1800 123 4567', tel: 'tel:18001234567', wa: null });
  });
});

describe('webLink', () => {
  it('finds a safe link in what was typed', () => {
    expect(webLink('example.com')).toBe('https://example.com');
    expect(webLink('http://example.com/a')).toBe('http://example.com/a');
    expect(webLink('example.in (parked)')).toBe('https://example.in');
    expect(webLink('none')).toBeNull();
    expect(webLink('javascript:alert(1)')).toBeNull();
    expect(webLink(null)).toBeNull();
  });
});

describe('countWeek', () => {
  it('counts what was logged in the week', () => {
    const c = countWeek([
      { kind: 'call', result: 'no_answer', n: 4 },
      { kind: 'whatsapp', result: 'sent', n: 7 },
      { kind: 'call', result: 'talked', n: 2 },
      { kind: 'email', result: 'replied', n: 1 },
      { kind: 'meeting', result: 'talked', n: 1 },
      { kind: 'stage', result: 'Proposal sent', n: 1 },
      { kind: 'stage', result: 'Won', n: 1 },
      { kind: 'stage', result: 'Contacted', n: 9 },
      { kind: 'note', result: null, n: 3 },
    ]);
    expect(c).toEqual({ touches: 15, conversations: 4, meetings: 1, proposals: 1, wins: 1 });
  });
});

describe('stages', () => {
  it('knows which are still open', () => {
    expect(isOpenStage('Contacted')).toBe(true);
    expect(isOpenStage('Won')).toBe(false);
    expect(isOpenStage('Lost')).toBe(false);
  });
});
