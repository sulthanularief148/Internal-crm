import { describe, expect, it } from 'vitest';
import { compactRupees, percentLabel, percentOf, rupees, splitByShares, toBasisPoints, toPaise } from '@/lib/money';

describe('toPaise', () => {
  it('reads amounts the way people type them', () => {
    expect(toPaise('500')).toBe(50_000);
    expect(toPaise('24,680')).toBe(2_468_000);
    expect(toPaise('₹2,345.60')).toBe(234_560);
    expect(toPaise('Rs 5000')).toBe(500_000);
    expect(toPaise('Rs. 60.5')).toBe(6_050);
    expect(toPaise('1,23,456.78')).toBe(12_345_678);
    expect(toPaise(4321.09)).toBe(432_109);
    expect(toPaise(0.1 + 0.2)).toBe(30);
  });

  it('refuses anything that is not a clear amount', () => {
    for (const bad of ['', '  ', 'abc', '12abc', '-5', '1.234', '1.2.3', null, undefined, Number.NaN, Number.POSITIVE_INFINITY, -1, 1.239]) {
      expect(toPaise(bad as string)).toBeNull();
    }
  });

  it('refuses amounts too large to be real', () => {
    expect(toPaise('99999999999999')).toBeNull();
  });
});

describe('rupees', () => {
  it('groups digits the Indian way and hides empty paise', () => {
    expect(rupees(2_468_000)).toBe('₹24,680');
    expect(rupees(12_345_678_00)).toBe('₹1,23,45,678');
    expect(rupees(345_679)).toBe('₹3,456.79');
    expect(rupees(6_050)).toBe('₹60.50');
    expect(rupees(0)).toBe('₹0');
  });

  it('puts a real minus sign before the rupee sign', () => {
    expect(rupees(-4_561_225)).toBe('−₹45,612.25');
  });

  it('can always show paise so columns line up', () => {
    expect(rupees(50_000, { paise: 'always' })).toBe('₹500.00');
  });
});

describe('compactRupees', () => {
  it('shortens for chart axes in thousands, lakhs and crores', () => {
    expect(compactRupees(0)).toBe('₹0');
    expect(compactRupees(90_000)).toBe('₹900');
    expect(compactRupees(1_000_000)).toBe('₹10K');
    expect(compactRupees(1_250_000)).toBe('₹12.5K');
    expect(compactRupees(15_000_000)).toBe('₹1.5L');
    expect(compactRupees(2_500_000_000)).toBe('₹2.5Cr');
    expect(compactRupees(-1_000_000)).toBe('−₹10K');
  });
});

describe('percentages', () => {
  it('works in hundredths of a percent and rounds to the nearest paisa', () => {
    expect(percentOf(1_654_321, 3000)).toBe(496_296);
    expect(percentOf(100, 3333)).toBe(33);
    expect(percentOf(0, 3000)).toBe(0);
  });

  it('reads and shows percentages', () => {
    expect(toBasisPoints('45')).toBe(4500);
    expect(toBasisPoints('12.5%')).toBe(1250);
    expect(toBasisPoints('100')).toBe(10000);
    expect(toBasisPoints('101')).toBeNull();
    expect(toBasisPoints('x')).toBeNull();
    expect(percentLabel(4500)).toBe('45%');
    expect(percentLabel(1250)).toBe('12.5%');
  });
});

describe('splitByShares', () => {
  it('splits so the parts always add up to the whole', () => {
    const parts = splitByShares(10_001, [4000, 2500, 2000, 1000, 500]);
    expect(parts.reduce((a, b) => a + b, 0)).toBe(10_001);
    expect(parts).toEqual([4001, 2500, 2000, 1000, 500]);
  });

  it('gives nothing when there is nothing to split', () => {
    expect(splitByShares(0, [5000, 5000])).toEqual([0, 0]);
    expect(splitByShares(-500, [5000, 5000])).toEqual([0, 0]);
  });

  it('works when the shares do not add up to 100%', () => {
    const parts = splitByShares(900, [1000, 2000]);
    expect(parts).toEqual([300, 600]);
  });
});
