/**
 * Image URLs. Look photos are the owner's own Instagram posts, served from
 * public/looks/ at 3:4. Product photos are hot-linked from Myntra's image CDN
 * at a requested size; they are never copied into the site.
 */
import { u } from '@/lib/paths';

const LOOK_NAME = /^[a-z0-9-]+$/;
export const LOOK_WIDTHS = [540, 1080] as const;

export function lookSrc(name: string, width: (typeof LOOK_WIDTHS)[number] = 1080): string {
  if (!LOOK_NAME.test(name)) throw new Error(`invalid look photo name: ${name}`);
  return u(`/looks/${name}-${width}.webp`);
}

export function lookSrcSet(name: string): string {
  return LOOK_WIDTHS.map((w) => `${lookSrc(name, w)} ${w}w`).join(', ');
}

const MYNTRA_PATH = /^[A-Za-z0-9/_.-]+\.jpg$/;
export const MYNTRA_CDN = 'https://assets.myntassets.com';

/** A sized Myntra product photo (3:4). */
export function productSrc(path: string, width = 540): string {
  if (!MYNTRA_PATH.test(path) || path.includes('..')) throw new Error(`invalid product photo path: ${path}`);
  const h = Math.round((width * 4) / 3);
  return `${MYNTRA_CDN}/h_${h},q_85,w_${width}/v1/assets/images/${path}`;
}

export function productSrcSet(path: string): string {
  return [360, 540, 720].map((w) => `${productSrc(path, w)} ${w}w`).join(', ');
}
