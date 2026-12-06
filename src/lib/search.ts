/** Search helpers shared by the server catalog and the static client filter. No data imports. */

export const MAX_QUERY_LENGTH = 80;

/** Normalize a user query: bounded, trimmed, lowercase, collapsed whitespace. */
export function normalizeQuery(raw: string | null | undefined): string {
  return (raw ?? '').normalize('NFKC').slice(0, MAX_QUERY_LENGTH).trim().toLowerCase().replace(/\s+/g, ' ');
}

export interface SearchDoc {
  haystack: string; // lowercase text
  merchants: readonly string[]; // merchants with a live link
  collections: readonly string[];
}

export interface SearchFilters {
  merchant?: string | null;
  collection?: string | null;
}

export function matches(doc: SearchDoc, query: string, filters: SearchFilters = {}): boolean {
  if (filters.collection && !doc.collections.includes(filters.collection)) return false;
  if (filters.merchant && !doc.merchants.includes(filters.merchant)) return false;
  const terms = query ? query.split(' ') : [];
  return terms.every((t) => doc.haystack.includes(t));
}

export function resultLabel(count: number, filtered: boolean): string {
  return filtered ? `${count} ${count === 1 ? 'look' : 'looks'} found` : `${count} looks`;
}
