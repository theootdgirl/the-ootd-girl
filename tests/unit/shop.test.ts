import { describe, expect, it } from 'vitest';
import { budgetOf, cropStyle } from '@/lib/shop';
import { listPieces } from '@/lib/catalog';

const now = new Date('2026-12-07T00:00:00Z');
const num = (s: string) => Number.parseFloat(s);

describe('piece crops', () => {
  it('never shows past the photo edge', () => {
    for (const { item } of listPieces(now)) {
      const { width, left, top } = item.crop;
      const z = num(width) / 100;
      expect(z).toBeGreaterThanOrEqual(1);
      for (const offset of [num(left) / 100, num(top) / 100]) {
        expect(offset).toBeLessThanOrEqual(0);
        expect(offset).toBeGreaterThanOrEqual(1 - z - 1e-9);
      }
    }
  });
  it('centres the hotspot when there is room', () => {
    expect(cropStyle({ x: 0.5, y: 0.5 }, 'outer')).toEqual({ width: '200.00%', left: '-50.00%', top: '-50.00%' });
  });
});

describe('budgets', () => {
  it('buckets by paise with exclusive upper bounds', () => {
    expect(budgetOf(99900)).toBe('under-1000');
    expect(budgetOf(100000)).toBe('1000-2000');
    expect(budgetOf(299999)).toBe('2000-3000');
    expect(budgetOf(300000)).toBe('3000-plus');
    expect(budgetOf(null)).toBe('');
  });
});
