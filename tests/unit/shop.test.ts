import { describe, expect, it } from 'vitest';
import { budgetOf, COLOURS } from '@/lib/shop';
import { listPieces } from '@/lib/catalog';

const now = new Date('2026-12-11T00:00:00Z');

describe('product photos', () => {
  it("come from the retailers' image CDNs, several per piece", () => {
    for (const { item } of listPieces(now)) {
      expect(item.images.length).toBeGreaterThanOrEqual(3);
      for (const img of item.images)
        expect(img.src).toMatch(/^https:\/\/(assets\.myntassets\.com|adn-static1\.nykaa\.com|cdn\.shopify\.com)\//);
    }
  });
  it('every piece has a known colour swatch', () => {
    const known = new Set(COLOURS.map((c) => c.slug));
    for (const { item } of listPieces(now)) expect(known.has(item.colour)).toBe(true);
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
