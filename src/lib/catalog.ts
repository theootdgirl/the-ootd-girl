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
import { listInstagramPosts } from '@/lib/instagram';
import { captionLookText, captionStory, parseCaptionPieces, postIso, shortcodeOf } from '@/lib/instagram-looks';
import { u } from '@/lib/paths';
import { INSTAGRAM, postUrl } from '@/lib/social';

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
  /** Numbered dot on the look photo; null when the position is not known (synced looks). */
  hotspot: { x: number; y: number } | null;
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
  /** This look's Instagram post, or the profile when the post's address is not known. */
  instagram: string;
  items: PublicItem[];
}

export const IMAGE_WIDTH = 1080;
export const IMAGE_HEIGHT = 1440;

interface PriceCheck {
  /** null when the page gave photos but no price. */
  price: number | null;
  mrp: number;
  inStock: boolean;
  checkedAt: string;
  droppedFrom: number | null;
  droppedAt: string | null;
  /** Product photos read from the shop page (Myntra CDN paths or full URLs on an allowed CDN). */
  photos?: string[];
  /** Read by hand from a shop that blocks the nightly check (AJIO, Meesho); trusted for 14 days. */
  manual?: boolean;
  /** Name and brand from the shop page, used when the caption link has none. */
  name?: string;
  brand?: string;
}
const CHECKS = PRICES as Record<string, PriceCheck>;
/** A daily check is trusted for 3 days; a "price dropped" tag lasts 7. */
const CHECK_TTL_MS = 3 * 86400000;
const DROP_TTL_MS = 7 * 86400000;
const MANUAL_TTL_MS = 14 * 86400000;

/** prices.json keys: the bare ID for Myntra, `<merchant>:<id>` for other retailers. */
export function priceKey(merchant: string, externalId: string): string {
  return merchant === 'myntra' ? externalId : `${merchant}:${externalId}`;
}

function latestCheck(item: { merchant: string; externalId: string }, now: Date) {
  const c = CHECKS[priceKey(item.merchant, item.externalId)];
  if (!c || c.price === null) return undefined;
  const checked = Date.parse(c.checkedAt);
  const ttl = c.manual ? MANUAL_TTL_MS : CHECK_TTL_MS;
  if (Number.isNaN(checked) || now.getTime() - checked > ttl) return undefined;
  const offer: Offer = {
    pricePaise: c.price * 100,
    displayAllowed: true,
    observedAt: c.checkedAt,
    expiresAt: new Date(checked + ttl).toISOString(),
  };
  const dropped =
    c.droppedFrom !== null && c.droppedAt !== null && c.droppedFrom > c.price! && now.getTime() - Date.parse(c.droppedAt) < DROP_TTL_MS;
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
      alt: `${look.title}: ${look.dek} Outfit post from Instagram @${INSTAGRAM.handle}.`,
    },
    instagram: postUrl(shortcodeOf(look.photo.permalink)),
    items,
  };
}

const published = () => LOOKS.filter((l) => l.state === 'published');

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .slice(0, 6)
    .join('-');

/** Product photos by shop and product ID: from the nightly check, then from hand-made looks. */
const knownPhotos = () => {
  const map = new Map<string, string[]>();
  for (const [key, c] of Object.entries(CHECKS)) if (c.photos?.length) map.set(key, c.photos);
  for (const look of LOOKS)
    for (const item of look.items) if (item.images.length) map.set(priceKey(item.merchant, item.externalId), item.images);
  return map;
};

/** Synced posts that have no hand-made look, oldest first. */
function unmatchedPosts() {
  const taken = new Set(LOOKS.map((l) => shortcodeOf(l.photo.permalink)).filter(Boolean));
  return listInstagramPosts()
    .filter((p) => {
      const code = shortcodeOf(p.permalink);
      // A post sent without its address still counts when it has a fixed number.
      return code === undefined ? p.code !== undefined : !taken.has(code);
    })
    .sort((a, b) => postIso(a).localeCompare(postIso(b)));
}

/** True when a synced post's caption lists at least one shop link. */
export const hasShopLinks = (caption: string) => parseCaptionPieces(caption).length > 0;

/**
 * Every synced Instagram post with shop links in its caption, and no hand-made
 * look, becomes a look of its own, numbered after the hand-made ones in posting
 * order (ADR 0017). Posts with no shop links, such as the welcome post, are not
 * looks; see introPost().
 */
function syncedLooks(now: Date): PublicLook[] {
  const photos = knownPhotos();
  const fixed = new Set(listInstagramPosts().map((p) => p.code));
  const nextFree = (i: number): number => (fixed.has(`OOTD-${String(i).padStart(4, '0')}`) ? nextFree(i + 1) : i);
  let n = Math.max(0, ...LOOKS.map((l) => Number(l.code.replace(/\D/g, '')) || 0));
  return unmatchedPosts()
    .filter((p) => hasShopLinks(p.caption))
    .map((post): PublicLook => {
      const code = post.code ?? `OOTD-${String((n = nextFree(n + 1))).padStart(4, '0')}`;
      const text = captionLookText(post.caption);
      const items = parseCaptionPieces(post.caption).map((piece, i): PublicItem => {
        const key = priceKey(piece.merchant, piece.externalId);
        const validated = validateMerchantUrl(piece.url, piece.merchant, DATA_MODE);
        const href = validated.ok ? validated.url : null;
        const check = href ? latestCheck(piece, now) : undefined;
        const pricePaise = check ? displayablePrice(check.offer, now) : null;
        return {
          id: `ig-${post.id}-${i + 1}`,
          number: i + 1,
          // Short share links (AJIO, Meesho) carry no name: use the one read from the shop page.
          label: piece.merchant === 'myntra' ? piece.label : (CHECKS[key]?.name ?? piece.label),
          brand: piece.merchant === 'myntra' ? piece.brand : (CHECKS[key]?.brand ?? piece.brand),
          kind: piece.kind,
          colour: piece.colour,
          match: piece.match,
          merchant: { slug: piece.merchant, name: MERCHANTS[piece.merchant].name },
          href,
          pricePaise,
          wasPaise: pricePaise !== null ? (check?.wasPaise ?? null) : null,
          inStock: href ? (check?.inStock ?? null) : null,
          hotspot: null,
          images: (photos.get(key) ?? []).flatMap((p) => {
            try {
              return [{ src: productSrc(p), srcset: productSrcSet(p) }];
            } catch {
              return []; // a photo on a CDN the site does not allow
            }
          }),
        };
      });
      const src = u(post.image);
      return {
        code,
        slug: `${slugify(text.title) || 'look'}-${code.slice(5)}`,
        title: text.title,
        dek: text.dek,
        description: text.description,
        collections: text.collections
          .map((slug) => COLLECTIONS.find((c) => c.slug === slug))
          .filter((c): c is NonNullable<typeof c> => Boolean(c))
          .map(({ slug, title }) => ({ slug, title })),
        aiGenerated: true,
        publishedAt: postIso(post),
        image: {
          src,
          srcset: `${src} 1080w`,
          width: IMAGE_WIDTH,
          height: IMAGE_HEIGHT,
          alt: `${text.title}: ${text.dek} Outfit post from Instagram @${INSTAGRAM.handle}.`,
        },
        instagram: postUrl(shortcodeOf(post.permalink)),
        items,
      };
    });
}

/**
 * The first post without shop links (the welcome post), shown on the homepage
 * as the "about this page" note.
 */
export function introPost() {
  const post = unmatchedPosts().find((p) => !hasShopLinks(p.caption));
  if (!post) return undefined;
  const [title, ...paragraphs] = captionStory(post.caption);
  return {
    title: (title ?? []).join(' ').replace(/[!.,]+$/, ''),
    paragraphs,
    image: u(post.image),
    instagram: postUrl(shortcodeOf(post.permalink)),
  };
}

export function listLooks(now = new Date()): PublicLook[] {
  return [...published().map((l) => project(l, now)), ...syncedLooks(now)].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getLook(slug: string, now = new Date()): PublicLook | undefined {
  return listLooks(now).find((l) => l.slug === slug);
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

/** Shop links from synced captions, for the nightly price and photo check on the owner's PC. */
export function listCaptionShopLinks() {
  const seen = new Map<string, { key: string; merchant: MerchantSlug; externalId: string; url: string }>();
  for (const post of listInstagramPosts())
    for (const piece of parseCaptionPieces(post.caption)) {
      const key = priceKey(piece.merchant, piece.externalId);
      if (!seen.has(key) && validateMerchantUrl(piece.url, piece.merchant, DATA_MODE).ok)
        seen.set(key, { key, merchant: piece.merchant, externalId: piece.externalId, url: piece.url });
    }
  return [...seen.values()];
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
