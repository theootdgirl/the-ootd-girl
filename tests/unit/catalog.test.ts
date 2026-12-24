import { describe, expect, it } from 'vitest';
import { LOOKS } from '@/data/fixtures';
import prices from '@/data/prices.json';
import { findItems, getLook, listLooks, normalizeQuery, searchLooks } from '@/lib/catalog';
import { INSTAGRAM } from '@/lib/social';

const now = new Date('2026-12-11T00:00:00Z');

describe('public catalog projection', () => {
  it('lists only published looks', () => {
    const published = new Set(LOOKS.filter((l) => l.state === 'published').map((l) => l.slug));
    for (const look of listLooks(now)) expect(published.has(look.slug)).toBe(true);
    for (const d of LOOKS.filter((l) => l.state !== 'published')) expect(getLook(d.slug, now)).toBeUndefined();
  });

  it('lists newest first', () => {
    const dates = listLooks(now).map((l) => l.publishedAt);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it('links only to approved retailer product pages', () => {
    const items = listLooks(now).flatMap((l) => l.items);
    const sourceById = new Map(LOOKS.flatMap((l) => l.items).map((i) => [i.id, i]));
    for (const item of items) {
      const src = sourceById.get(item.id)!;
      if (src.linkState !== 'approved') expect(item.href).toBeNull();
      if (item.href)
        expect(item.href).toMatch(
          /^https:\/\/(www\.myntra\.com|www\.nykaafashion\.com|littleboxindia\.com|www\.ajio\.com|ajioapps\.onelink\.me|www\.meesho\.com)\//,
        );
    }
  });

  it('shows a seen price only while it is fresh', () => {
    const price = (when: Date) =>
      listLooks(when)
        .flatMap((l) => l.items)
        .find((i) => i.id === 'my-32825100')?.pricePaise;
    // The nightly check rewrites prices.json, so read the expected price from it.
    const check = (prices as Record<string, { price: number; checkedAt: string }>)['32825100'];
    const afterCheck = new Date(Date.parse(check.checkedAt) + 60 * 60 * 1000);
    expect(price(afterCheck)).toBe(check.price * 100);
    expect(price(new Date('2027-01-15T00:00:00Z'))).toBeNull();
  });

  it('serves look photos from the site and links each to the current Instagram account', () => {
    for (const look of listLooks(now)) {
      expect(look.image.src).toMatch(/\/looks\/[a-z0-9-]+-1080\.webp$/);
      expect(look.instagram).toBe(INSTAGRAM.url);
    }
  });

  it('keeps hotspots inside the image', () => {
    for (const { hotspot } of listLooks(now).flatMap((l) => l.items)) {
      if (!hotspot) continue; // synced looks have no dots
      expect(hotspot.x).toBeGreaterThanOrEqual(0);
      expect(hotspot.x).toBeLessThanOrEqual(1);
      expect(hotspot.y).toBeGreaterThanOrEqual(0);
      expect(hotspot.y).toBeLessThanOrEqual(1);
    }
  });

  it('projects only allowlisted fields', () => {
    const look = listLooks(now)[0]!;
    expect(Object.keys(look).sort()).toEqual([
      'aiGenerated',
      'code',
      'collections',
      'dek',
      'description',
      'image',
      'instagram',
      'items',
      'publishedAt',
      'slug',
      'title',
    ]);
    expect(Object.keys(look.items[0]!).sort()).toEqual([
      'brand',
      'colour',
      'hotspot',
      'href',
      'id',
      'images',
      'inStock',
      'kind',
      'label',
      'match',
      'merchant',
      'number',
      'pricePaise',
      'wasPaise',
    ]);
  });
});

describe('search', () => {
  it('normalizes and bounds queries', () => {
    expect(normalizeQuery('  Office   EDIT ')).toBe('office edit');
    expect(normalizeQuery('x'.repeat(500))).toHaveLength(80);
    expect(normalizeQuery(null)).toBe('');
  });
  it('finds by look code, garment, brand and filter', () => {
    expect(searchLooks('ootd-0003', {}, now).map((l) => l.code)).toEqual(['OOTD-0003']);
    expect(searchLooks('skirt', {}, now).map((l) => l.code)).toEqual(['OOTD-0008', 'OOTD-0004', 'OOTD-0003']);
    expect(searchLooks('dressberry', {}, now).map((l) => l.code)).toEqual([
      'OOTD-0008',
      'OOTD-0006',
      'OOTD-0004',
      'OOTD-0003',
      'OOTD-0001',
    ]);
    expect(searchLooks('', { collection: 'weekend' }, now).map((l) => l.code)).toEqual(['OOTD-0008', 'OOTD-0005', 'OOTD-0002']);
    expect(searchLooks('<script>', {}, now)).toHaveLength(0);
  });
});

describe('saved items', () => {
  it('ignores unknown IDs', () => {
    expect(findItems(['my-32825100', 'nope'], now).map((e) => e.item.id)).toEqual(['my-32825100']);
  });
});
