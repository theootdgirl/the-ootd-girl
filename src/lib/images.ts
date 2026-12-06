/**
 * Demo photography is hot-linked from Unsplash's image CDN (as their API
 * guidelines ask) and center-cropped to 4:5, the same crop hotspots were
 * placed on. Real looks will use our own rights-cleared derivatives.
 */
const CDN = 'https://images.unsplash.com/';
const PATH = /^photo-[0-9a-f-]+$/;
export const WIDTHS = [360, 540, 720, 1080, 1440] as const;

export function photoSrc(path: string, width: number): string {
  if (!PATH.test(path)) throw new Error(`invalid photo path: ${path}`);
  const w = Math.round(width);
  const h = Math.round((w * 5) / 4);
  return `${CDN}${path}?w=${w}&h=${h}&fit=crop&crop=center&q=78&auto=format`;
}

export function photoSrcSet(path: string): string {
  return WIDTHS.map((w) => `${photoSrc(path, w)} ${w}w`).join(', ');
}
