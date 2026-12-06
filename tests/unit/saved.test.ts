import { describe, expect, it } from 'vitest';
import { parseSaved } from '@/lib/saved';

describe('parseSaved', () => {
  it('accepts a clean list and dedupes', () => {
    expect(parseSaved('["fx-0001-1","fx-0001-1","fx-0002-1"]')).toEqual(['fx-0001-1', 'fx-0002-1']);
  });
  it('drops junk safely', () => {
    expect(parseSaved('not json')).toEqual([]);
    expect(parseSaved('{"a":1}')).toEqual([]);
    expect(parseSaved('[1, null, "<img onerror=x>", "ok-id"]')).toEqual(['ok-id']);
    expect(parseSaved(null)).toEqual([]);
  });
  it('caps the list length', () => {
    const many = JSON.stringify(Array.from({ length: 500 }, (_, i) => `id-${i}`));
    expect(parseSaved(many)).toHaveLength(200);
  });
});
