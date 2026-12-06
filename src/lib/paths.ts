/**
 * Prefix an internal path with the deploy base (e.g. `/the-ootd-girl` on
 * GitHub Pages, empty on a root domain). Always pass a path starting with `/`.
 */
const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '');

export function u(path: string): string {
  if (!path.startsWith('/')) throw new Error(`internal path must start with "/": ${path}`);
  return `${BASE}${path}`;
}

/** Strip the deploy base from a pathname, for active-nav checks. */
export function stripBase(pathname: string): string {
  if (BASE && pathname.startsWith(BASE)) return pathname.slice(BASE.length) || '/';
  return pathname;
}
