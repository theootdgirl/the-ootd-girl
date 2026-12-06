/**
 * Public catalog projection. Only published looks and allowlisted fields leave
 * this module; drafts, link states and internal IDs never reach a page.
 * Milestone 1 reads fixtures. Phase 3 swaps the source for a Supabase
 * public projection without changing these types.
 */
import { COLLECTIONS, LOOKS, MERCHANTS, type Colour, type FixtureLook, type GarmentKind, type MatchKind } from '@/data/fixtures';
import { cropStyle } from '@/lib/shop';
import { validateMerchantUrl, type DataMode, type MerchantSlug } from '@/lib/affiliate/validate-url';
import { displayablePrice } from '@/lib/money';
import { photoSrc, photoSrcSet } from '@/lib/images';
import { matches, normalizeQuery, type SearchDoc, type SearchFilters } from '@/lib/search';

export const DATA_MODE: DataMode = 'fixture';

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
  hotspot: { x: number; y: number };
  /** Inline style that crops the look photo to this piece. */
  crop: { width: string; left: string; top: string };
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
  credit: { name: string; url: string };
  items: PublicItem[];
}

export const IMAGE_WIDTH = 1080;
export const IMAGE_HEIGHT = 1350;

function project(look: FixtureLook, now: Date): PublicLook {
  const items = look.items.map((item, i): PublicItem => {
    const validated = validateMerchantUrl(item.url, item.merchant, DATA_MODE);
    const href = item.linkState === 'approved' && validated.ok ? validated.url : null;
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
      pricePaise: href ? displayablePrice(item.offer, now) : null,
      hotspot: item.hotspot,
      crop: cropStyle(item.hotspot, item.kind),
    };
  });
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
      src: photoSrc(look.photo.path, 1080),
      srcset: photoSrcSet(look.photo.path),
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
      alt: `${look.title}: ${look.dek} Demo photograph; linked pieces are similar styles, not the exact items shown.`,
    },
    credit: {
      name: look.photo.photographer,
      url: `https://unsplash.com/@${look.photo.profile}?utm_source=the_ootd_girl&utm_medium=referral`,
    },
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
        look: { slug: look.slug, title: look.title, code: look.code, image: look.image.src, srcset: look.image.srcset },
      })),
  );
}

/** Every published piece with its look, newest look first: the shop catalogue. */
export function listPieces(now = new Date()) {
  return listLooks(now).flatMap((look) => look.items.map((item) => ({ item, look })));
}

export function formatIstDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(iso));
}
