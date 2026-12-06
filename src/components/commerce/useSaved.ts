import { useCallback, useSyncExternalStore } from 'react';
import { readSaved, subscribeSaved, toggleSaved } from '@/lib/saved';

let cache: { raw: string; ids: string[] } = { raw: '[]', ids: [] };
function snapshot(): string[] {
  const ids = readSaved();
  const raw = JSON.stringify(ids);
  if (raw !== cache.raw) cache = { raw, ids };
  return cache.ids;
}
const empty: string[] = [];

export function useSaved() {
  const ids = useSyncExternalStore(subscribeSaved, snapshot, () => empty);
  const toggle = useCallback((id: string) => toggleSaved(id), []);
  return { ids, toggle };
}
