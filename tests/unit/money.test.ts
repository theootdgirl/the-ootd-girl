import { describe, expect, it } from 'vitest';
import { displayablePrice, formatPaise } from '@/lib/money';

const now = new Date('2026-12-07T00:00:00Z');

describe('formatPaise', () => {
  it('formats whole rupees and paise', () => {
    expect(formatPaise(189900)).toBe('₹1,899');
    expect(formatPaise(10000050)).toBe('₹1,00,000.50');
    expect(formatPaise(5)).toBe('₹0.05');
  });
  it('rejects floats and negatives', () => {
    expect(() => formatPaise(1.5)).toThrow(RangeError);
    expect(() => formatPaise(-1)).toThrow(RangeError);
  });
});

describe('displayablePrice', () => {
  const base = { pricePaise: 99900, displayAllowed: true, observedAt: '2026-12-01T00:00:00Z', expiresAt: '2026-12-08T00:00:00Z' };
  it('shows a fresh, permitted price', () => {
    expect(displayablePrice(base, now)).toBe(99900);
  });
  it('hides expired, unpermitted, missing or inconsistent offers', () => {
    expect(displayablePrice({ ...base, expiresAt: '2026-12-06T00:00:00Z' }, now)).toBeNull();
    expect(displayablePrice({ ...base, displayAllowed: false }, now)).toBeNull();
    expect(displayablePrice({ ...base, pricePaise: null }, now)).toBeNull();
    expect(displayablePrice({ ...base, expiresAt: base.observedAt }, now)).toBeNull();
    expect(displayablePrice({ ...base, observedAt: '2026-12-10T00:00:00Z', expiresAt: '2026-12-20T00:00:00Z' }, now)).toBeNull();
    expect(displayablePrice(undefined, now)).toBeNull();
  });
});
