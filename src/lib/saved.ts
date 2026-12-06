/**
 * Local wishlist. Stores only public item IDs in this browser's localStorage;
 * nothing is sent to a server. Fails soft when storage is unavailable.
 */
const KEY = 'ootd:saved:v1';
const EVENT = 'ootd:saved-change';
const MAX_ITEMS = 200;
const ID = /^[a-z0-9-]{1,64}$/;

export function storageAvailable(): boolean {
  try {
    const k = '__ootd_probe__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

export function parseSaved(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((v): v is string => typeof v === 'string' && ID.test(v)))].slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

export function readSaved(): string[] {
  try {
    return parseSaved(window.localStorage.getItem(KEY));
  } catch {
    return [];
  }
}

export function writeSaved(ids: string[]): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(parseSaved(JSON.stringify(ids))));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}

export function toggleSaved(id: string): { saved: boolean; ok: boolean } {
  const current = readSaved();
  const saved = !current.includes(id);
  const next = saved ? [id, ...current] : current.filter((x) => x !== id);
  return { saved, ok: writeSaved(next) };
}

export function subscribeSaved(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) callback();
  };
  window.addEventListener(EVENT, callback);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener('storage', onStorage);
  };
}
