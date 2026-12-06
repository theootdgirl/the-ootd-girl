import { describe, expect, it } from 'vitest';
import { LOOKS } from '@/data/fixtures';
import { findItems, getLook, listLooks, normalizeQuery, searchLooks } from '@/lib/catalog';

const now = new Date('2026-12-07T00:00:00Z');

describe('public catalog projection', () => {
  it('never exposes drafts', () => {
    const drafts = LOOKS.filter((l) => l.state !== 'published');
    expect(drafts.length).toBeGreaterThan(0);
    for (const d of drafts) {
      expect(getLook(d.slug, now)).toBeUndefined();
      expect(listLooks(now).some((l) => l.slug === d.slug)).toBe(false);
      expect(searchLooks(d.title, {}, now)).toHaveLength(0);
    }
  });

  it('lists newest first', () => {
    const dates = listLooks(now).map((l) => l.publishedAt);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it('gives no link to disabled, pending or invalid items', () => {
    const items = listLooks(now).flatMap((l) => l.items);
    const fixtureById = new Map(LOOKS.flatMap((l) => l.items).map((i) => [i.id, i]));
    for (const item of items) {
      const src = fixtureById.get(item.id)!;
      if (src.linkState !== 'approved') expect(item.href).toBeNull();
      if (item.href) expect(item.href.startsWith('https://fixture.example/')).toBe(true);
    }
  });

  it('only shows a price for a link that is shown and fresh', () => {
    const items = listLooks(now).flatMap((l) => l.items);
    expect(items.find((i) => i.id === 'fx-0001-3')?.pricePaise).toBe(189900);
    expect(items.find((i) => i.id === 'fx-0001-4')?.pricePaise).toBeNull(); // expired
  });

  it('keeps hotspots inside the image', () => {
    for (const item of listLooks(now).flatMap((l) => l.items)) {
      expect(item.hotspot.x).toBeGreaterThanOrEqual(0);
      expect(item.hotspot.x).toBeLessThanOrEqual(1);
      expect(item.hotspot.y).toBeGreaterThanOrEqual(0);
      expect(item.hotspot.y).toBeLessThanOrEqual(1);
    }
  });

  it('projects only allowlisted fields', () => {
    const look = listLooks(now)[0]!;
    expect(Object.keys(look).sort()).toEqual([
      'aiGenerated',
      'code',
      'collections',
      'description',
      'image',
      'items',
      'publishedAt',
      'slug',
      'title',
    ]);
    expect(Object.keys(look.items[0]!).sort()).toEqual([
      'brand',
      'hotspot',
      'href',
      'id',
      'kind',
      'label',
      'match',
      'merchant',
      'number',
      'pricePaise',
    ]);
  });
});

describe('search', () => {
  it('normalizes and bounds queries', () => {
    expect(normalizeQuery('  Office   EDIT ')).toBe('office edit');
    expect(normalizeQuery('x'.repeat(500))).toHaveLength(80);
    expect(normalizeQuery(null)).toBe('');
  });
  it('finds by look code, garment and filter', () => {
    expect(searchLooks('ootd-0003', {}, now).map((l) => l.code)).toEqual(['OOTD-0003']);
    expect(searchLooks('blazer', {}, now).map((l) => l.code)).toEqual(['OOTD-0001']);
    expect(searchLooks('', { collection: 'beachwear' }, now).map((l) => l.code)).toEqual(['OOTD-0004']);
    expect(searchLooks('<script>', {}, now)).toHaveLength(0);
  });
});

describe('saved items', () => {
  it('ignores unknown IDs', () => {
    expect(findItems(['fx-0001-1', 'nope'], now).map((e) => e.item.id)).toEqual(['fx-0001-1']);
  });
});
