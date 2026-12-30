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

/** Other retailers' image CDNs, each with its own resize parameter. */
const OTHER_CDNS: { prefix: string; sized: (base: string, w: number) => string }[] = [
  { prefix: 'https://adn-static1.nykaa.com/', sized: (b, w) => `${b}?tr=w-${w}` },
  { prefix: 'https://cdn.shopify.com/s/files/', sized: (b, w) => `${b}?width=${w}` },
  // AJIO, Meesho and Uniqlo photos are used at the size their product page gives.
  { prefix: 'https://assets-jiocdn.ajio.com/', sized: (b) => b },
  { prefix: 'https://assets.ajio.com/', sized: (b) => b },
  { prefix: 'https://images.meesho.com/', sized: (b) => b },
  { prefix: 'https://image.uniqlo.com/', sized: (b) => b },
];
const OTHER_PATH = /^[A-Za-z0-9/_.:-]+\.(jpe?g|png|webp|avif)$/i;

/** A sized product photo (3:4): a Myntra path, or a full URL on an allowed retailer CDN. */
export function productSrc(path: string, width = 540): string {
  if (path.startsWith('https://')) {
    const base = path.split('?')[0]!;
    const cdn = OTHER_CDNS.find((c) => base.startsWith(c.prefix));
    if (!cdn || !OTHER_PATH.test(base) || base.includes('..')) throw new Error(`invalid product photo URL: ${path}`);
    return cdn.sized(base, width);
  }
  if (!MYNTRA_PATH.test(path) || path.includes('..')) throw new Error(`invalid product photo path: ${path}`);
  const h = Math.round((width * 4) / 3);
  return `${MYNTRA_CDN}/h_${h},q_85,w_${width}/v1/assets/images/${path}`;
}

export function productSrcSet(path: string): string {
  return [360, 540, 720].map((w) => `${productSrc(path, w)} ${w}w`).join(', ');
}
