/**
 * Public catalog projection. Only published looks and allowlisted fields leave
 * this module; drafts, link states and internal IDs never reach a page.
 * Milestone 1 reads fixtures. Phase 3 swaps the source for a Supabase
 * public projection without changing these types.
 */
import { COLLECTIONS, LOOKS, MERCHANTS, type Colour, type FixtureLook, type GarmentKind, type MatchKind } from '@/data/fixtures';
import { validateMerchantUrl, type DataMode, type MerchantSlug } from '@/lib/affiliate/validate-url';
import { displayablePrice, type Offer } from '@/lib/money';
import PRICES from '@/data/prices.json';
import { lookSrc, lookSrcSet, productSrc, productSrcSet } from '@/lib/images';
import { matches, normalizeQuery, type SearchDoc, type SearchFilters } from '@/lib/search';

export const DATA_MODE: DataMode = 'live';

export interface PublicItem {
  id: string;
  number: number;
  label: string;
  brand: string;
  kind: GarmentKind;
  colour: Colour;
  match: MatchKind;
  merchant: { slug: MerchantSlug; name: string };
  /** null when the link is not approved or fails validation: render no CTA. */
  href: string | null;
  pricePaise: number | null;
  /** Earlier price when the latest daily check found it lower; null otherwise. */
  wasPaise: number | null;
  /** From the daily check; null when unknown or stale. */
  inStock: boolean | null;
  hotspot: { x: number; y: number };
  /** Product photos from the retailer, first one is the card image. */
  images: { src: string; srcset: string }[];
}

export interface PublicLook {
  code: string;
  slug: string;
  title: string;
  dek: string;
  description: string;
  collections: { slug: string; title: string }[];
  aiGenerated: boolean;
  publishedAt: string;
  image: { src: string; srcset: string; width: number; height: number; alt: string };
  /** The Instagram post this look comes from. */
  instagram: string;
  items: PublicItem[];
}

export const IMAGE_WIDTH = 1080;
export const IMAGE_HEIGHT = 1440;

interface PriceCheck {
  price: number;
  mrp: number;
  inStock: boolean;
  checkedAt: string;
  droppedFrom: number | null;
  droppedAt: string | null;
}
const CHECKS = PRICES as Record<string, PriceCheck>;
/** A daily check is trusted for 3 days; a "price dropped" tag lasts 7. */
const CHECK_TTL_MS = 3 * 86400000;
const DROP_TTL_MS = 7 * 86400000;

/** prices.json keys: the bare ID for Myntra, `<merchant>:<id>` for other retailers. */
export function priceKey(merchant: string, externalId: string): string {
  return merchant === 'myntra' ? externalId : `${merchant}:${externalId}`;
}

function latestCheck(item: FixtureLook['items'][number], now: Date) {
  const c = CHECKS[priceKey(item.merchant, item.externalId)];
  if (!c) return undefined;
  const checked = Date.parse(c.checkedAt);
  if (Number.isNaN(checked) || now.getTime() - checked > CHECK_TTL_MS) return undefined;
  const offer: Offer = {
    pricePaise: c.price * 100,
    displayAllowed: true,
    observedAt: c.checkedAt,
    expiresAt: new Date(checked + CHECK_TTL_MS).toISOString(),
  };
  const dropped =
    c.droppedFrom !== null && c.droppedAt !== null && c.droppedFrom > c.price && now.getTime() - Date.parse(c.droppedAt) < DROP_TTL_MS;
  return { offer, inStock: c.inStock, wasPaise: dropped ? c.droppedFrom! * 100 : null };
}

function project(look: FixtureLook, now: Date): PublicLook {
  const items = look.items.map((item, i): PublicItem => {
    const validated = validateMerchantUrl(item.url, item.merchant, DATA_MODE);
    const href = item.linkState === 'approved' && validated.ok ? validated.url : null;
    const check = latestCheck(item, now);
    const pricePaise = href ? displayablePrice(check?.offer ?? item.offer, now) : null;
    return {
      id: item.id,
      number: i + 1,
      label: item.label,
      brand: item.brand,
      kind: item.kind,
      colour: item.colour,
      match: item.match,
      merchant: { slug: item.merchant, name: MERCHANTS[item.merchant].name },
      href,
      pricePaise,
      wasPaise: pricePaise !== null ? (check?.wasPaise ?? null) : null,
      inStock: href ? (check?.inStock ?? null) : null,
      hotspot: item.hotspot,
      images: item.images.map((p) => ({ src: productSrc(p), srcset: productSrcSet(p) })),
    };
  });
  // Out-of-stock pieces go to the end of the list; they keep their photo numbers.
  items.sort((a, b) => Number(a.inStock === false) - Number(b.inStock === false));
  return {
    code: look.code,
    slug: look.slug,
    title: look.title,
    dek: look.dek,
    description: look.description,
    collections: look.collections
      .map((slug) => COLLECTIONS.find((c) => c.slug === slug))
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
      .map(({ slug, title }) => ({ slug, title })),
    aiGenerated: look.aiGenerated,
    publishedAt: look.publishedAt,
    image: {
      src: lookSrc(look.photo.name, 1080),
      srcset: lookSrcSet(look.photo.name),
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
      alt: `${look.title}: ${look.dek} Outfit post from Instagram @the.ootd.girl.`,
    },
    instagram: look.photo.permalink,
    items,
  };
}

const published = () => LOOKS.filter((l) => l.state === 'published').sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export function listLooks(now = new Date()): PublicLook[] {
  return published().map((l) => project(l, now));
}

export function getLook(slug: string, now = new Date()): PublicLook | undefined {
  const look = published().find((l) => l.slug === slug);
  return look ? project(look, now) : undefined;
}

export function listCollections() {
  return COLLECTIONS.map((c) => ({ ...c }));
}

export function getCollection(slug: string, now = new Date()) {
  const collection = COLLECTIONS.find((c) => c.slug === slug);
  if (!collection) return undefined;
  return { ...collection, looks: listLooks(now).filter((l) => l.collections.some((c) => c.slug === slug)) };
}

export function relatedLooks(look: PublicLook, limit = 3, now = new Date()): PublicLook[] {
  const slugs = new Set(look.collections.map((c) => c.slug));
  return listLooks(now)
    .filter((l) => l.slug !== look.slug && l.collections.some((c) => slugs.has(c.slug)))
    .slice(0, limit);
}

export { MAX_QUERY_LENGTH, normalizeQuery } from '@/lib/search';

/** Text, merchants and collections a look can be found by. */
export function searchDoc(look: PublicLook): SearchDoc {
  return {
    haystack: [
      look.title,
      look.code,
      look.description,
      ...look.collections.map((c) => c.title),
      ...look.items.flatMap((i) => [i.label, i.brand, i.kind]),
    ]
      .join(' ')
      .toLowerCase(),
    merchants: [...new Set(look.items.filter((i) => i.href).map((i) => i.merchant.slug))],
    collections: look.collections.map((c) => c.slug),
  };
}

export function searchLooks(rawQuery: string | null | undefined, filters: SearchFilters = {}, now = new Date()): PublicLook[] {
  const q = normalizeQuery(rawQuery);
  return listLooks(now).filter((look) => matches(searchDoc(look), q, filters));
}

/** Look up a published item by ID, for the saved list. */
export function findItems(ids: readonly string[], now = new Date()) {
  const wanted = new Set(ids);
  return listLooks(now).flatMap((look) =>
    look.items
      .filter((i) => wanted.has(i.id))
      .map((item) => ({
        item,
        look: { slug: look.slug, title: look.title, code: look.code },
      })),
  );
}

/** Every published piece with its look, newest look first: the shop catalogue. */
export function listPieces(now = new Date()) {
  // A piece worn in several looks is listed once, under its newest look.
  const seen = new Set<string>();
  return listLooks(now)
    .flatMap((look) => look.items.map((item) => ({ item, look })))
    .filter(({ item }) => {
      const key = item.images[0]?.src ?? item.id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => Number(a.item.inStock === false) - Number(b.item.inStock === false));
}

export function formatIstDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(iso));
}
