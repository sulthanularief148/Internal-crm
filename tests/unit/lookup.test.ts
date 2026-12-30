import { describe, expect, it } from 'vitest';
import { phoneTail, siteName } from '@/lib/lookup';

describe('a phone number, however it was written', () => {
  it('keeps the part that stays the same', () => {
    for (const text of ['98765 43210', '+91 98765 43210', '+919876543210', '098765-43210', '(+91) 98765.43210']) expect([text, phoneTail(text)]).toEqual([text, '76543210']);
    expect(phoneTail('+966 50 000 0012')).toBe(phoneTail('050 000 0012'));
    expect(phoneTail('+65 0000 1122')).toBe('00001122');
  });

  it('leaves other text alone', () => {
    for (const text of ['', 'Blue Kite', '2026', '12 shops', '4321', '98765 43210 shop', '1234567890123456']) expect([text, phoneTail(text)]).toEqual([text, null]);
  });
});

describe('a web address, however it was copied', () => {
  it('keeps the name of the site', () => {
    for (const text of ['bluekite.example', 'www.bluekite.example/', 'https://www.BlueKite.example/contact?from=ad#top', ' http://bluekite.example ']) expect([text, siteName(text)]).toEqual([text, 'bluekite.example']);
    expect(siteName('https://shop.bluekite.example')).toBe('shop.bluekite.example');
  });

  it('leaves other text alone', () => {
    for (const text of ['', 'Blue Kite', '3.5', 'asha@bluekite.example', 'No. 5 Main road', 'a..b', 'website']) expect([text, siteName(text)]).toEqual([text, null]);
  });

  it('does not take a site that many share for the name of one company', () => {
    for (const text of ['https://www.facebook.com/bluekite', 'instagram.com/bluekite', 'https://m.facebook.com/x', 'https://wa.me/919876543210']) expect([text, siteName(text)]).toEqual([text, null]);
  });
});
