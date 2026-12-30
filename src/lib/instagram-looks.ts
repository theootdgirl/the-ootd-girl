/**
 * Turns synced Instagram posts into looks, so every post appears in Looks even
 * before (or without) a hand-made entry in src/data/fixtures.ts. A hand-made
 * look for the same post always wins.
 *
 * The pieces come from the caption's "Shop the Look" lines (inline or block format, see parseCaptionPieces), such as
 *   Top (similar) ~ @brand https://www.myntra.com/mailers/shirts/roadster/<slug>/36239707/buy
 * Product photos and prices are not known here (the cloud build cannot reach
 * the shops), so these pieces show a name, brand and shop link only.
 */
import type { Colour, GarmentKind, MatchKind } from '@/data/fixtures';
import type { MerchantSlug } from '@/lib/affiliate/validate-url';
import type { InstagramPost } from '@/lib/instagram';

export interface CaptionPiece {
  label: string;
  brand: string;
  kind: GarmentKind;
  colour: Colour;
  match: MatchKind;
  merchant: MerchantSlug;
  externalId: string;
  url: string;
}

const HOSTS: Record<string, MerchantSlug> = {
  'www.myntra.com': 'myntra',
  'myntra.com': 'myntra',
  'www.nykaafashion.com': 'nykaa-fashion',
  'nykaafashion.com': 'nykaa-fashion',
  'littleboxindia.com': 'littlebox',
  'www.littleboxindia.com': 'littlebox',
  'www.amazon.in': 'amazon-in',
  'amazon.in': 'amazon-in',
  'amzn.in': 'amazon-in',
  'www.ajio.com': 'ajio',
  'ajio.com': 'ajio',
  'ajioapps.onelink.me': 'ajio',
  'www.meesho.com': 'meesho',
  'meesho.com': 'meesho',
  'www.uniqlo.com': 'uniqlo',
};

const BRANDLESS: Record<MerchantSlug, string> = {
  myntra: 'Myntra',
  'amazon-in': 'Amazon',
  'nykaa-fashion': 'Nykaa Fashion',
  littlebox: 'Littlebox',
  ajio: 'AJIO',
  meesho: 'Meesho',
  uniqlo: 'Uniqlo',
};

const KINDS: [RegExp, GarmentKind][] = [
  [/\b(dress|gown|jumpsuit|co-?ord|saree|kurta set)\b/i, 'dress'],
  [/\b(jacket|blazer|coat|shrug|cardigan|outer)/i, 'outer'],
  [/\b(heels?|shoes?|sandals?|flats?|boots?|sneakers?|pumps?|mules?|loafers?|footwear)\b/i, 'shoes'],
  [/\b(bag|handbag|purse|clutch|tote|sling)\b/i, 'bag'],
  [/\b(skirt|trousers?|pants?|jeans|shorts|bottom|palazzos?|leggings)\b/i, 'bottom'],
  [/\b(top|shirt|blouse|tee|t-shirt|sweater|kurta|bodysuit|camisole)\b/i, 'top'],
];

const COLOURS: [RegExp, Colour][] = [
  [/\b(black|charcoal)\b/i, 'black'],
  [/\b(white|ivory|off-white)\b/i, 'white'],
  [/\b(grey|gray)\b/i, 'grey'],
  [/\b(blue|navy|teal)\b/i, 'blue'],
  [/\b(green|olive|mint)\b/i, 'green'],
  [/\b(pink|lavender|lilac|mauve|purple)\b/i, 'pink'],
  [/\b(red|maroon|burgundy|wine)\b/i, 'red'],
  [/\b(brown|tan|camel|coffee)\b/i, 'brown'],
  [/\b(silver|gold|rose gold)\b/i, 'silver'],
  [/\b(beige|cream|nude|neutral|taupe)\b/i, 'neutral'],
];

const title = (s: string) =>
  s
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => (w === '&' ? w : w[0]!.toUpperCase() + w.slice(1)))
    .join(' ');

const plain = (s: string) =>
  s
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Reads the shop links from a caption, in either of the owner's formats:
 *   Top (similar) ~ @brand https://…
 * or a block of lines:
 *   SKIRT (Similar)
 *   Addyvero – Black Solid Knee-Length Pencil Skirt
 *   🔗 https://…
 */
export function parseCaptionPieces(caption: string): CaptionPiece[] {
  const out: CaptionPiece[] = [];
  let context: string[] = []; // lines since the last link, for the block format
  for (const line of caption.split('\n')) {
    const inline = line.match(/^\s*([^~\n]{1,60}?)\s*~\s*(?:@(\S+)\s+)?(https:\/\/\S+)/);
    const bare = inline ? null : line.match(/https:\/\/\S+/);
    if (!inline && !bare) {
      const text = plain(line);
      if (text && !/^product code/i.test(text) && !/^[━─-]+$/.test(text)) context.push(text);
      continue;
    }
    const lines = context.filter((l) => l.length <= 80);
    context = [];
    let rawLabel: string;
    let blockName = '';
    let handle: string | undefined;
    if (inline) {
      rawLabel = inline[1]!.trim();
      handle = inline[2];
    } else {
      rawLabel = lines.find((l) => KINDS.some(([re]) => re.test(l.replace(/\(.*?\)/g, ''))) && l.length <= 40) ?? lines[0] ?? '';
      blockName = lines.at(-1) !== rawLabel ? (lines.at(-1) ?? '') : '';
    }
    let url: URL;
    try {
      url = new URL((inline ? inline[3] : bare![0])!.replace(/[)\].,!]+$/, ''));
    } catch {
      continue;
    }
    const merchant = HOSTS[url.hostname.toLowerCase()];
    if (!merchant || url.protocol !== 'https:') continue;
    const match: MatchKind = /similar/i.test(rawLabel) ? 'similar' : 'exact';
    const kindWord = rawLabel.replace(/\(.*?\)/g, '').trim();
    const parts = url.pathname.split('/').filter(Boolean);
    let externalId = '';
    let name = '';
    let brand = '';
    if (merchant === 'myntra') {
      // /mailers/<category>/<brand>/<slug>/<id>/buy  or  /<category>/<brand>/<slug>/<id>/buy
      const idAt = parts.findIndex((p) => /^\d+$/.test(p));
      externalId = idAt >= 0 ? parts[idAt]! : '';
      const slug = idAt >= 1 ? parts[idAt - 1]! : '';
      const brandSlug = idAt >= 2 ? parts[idAt - 2]! : '';
      brand = brandSlug ? title(brandSlug) : '';
      name = title(slug.replace(new RegExp(`^${brandSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-`), '').replace(/^women-/, ''));
    } else {
      // Short share links carry no product name, so the caption's label is the name.
      // Uniqlo ends its links with a colour code: /in/en/products/<id>/00
      externalId = (merchant === 'uniqlo' ? parts[parts.indexOf('products') + 1] : parts.at(-1)) ?? '';
      name = blockName.replace(/^.*?\s[–-]\s/, '') || kindWord;
    }
    if (!externalId) continue;
    if (!brand && handle) brand = handle.replace(/[_.]+/g, ' ').trim();
    if (!brand && /\s[–-]\s/.test(blockName)) brand = blockName.split(/\s[–-]\s/)[0]!.trim();
    const text = `${kindWord} ${name}`;
    out.push({
      label: name || kindWord,
      brand: brand || BRANDLESS[merchant],
      kind: KINDS.find(([re]) => re.test(text))?.[1] ?? 'accessory',
      colour: COLOURS.find(([re]) => re.test(name))?.[1] ?? 'multi',
      match,
      merchant,
      externalId,
      url: url.href,
    });
  }
  return out;
}

/** Instagram shortcode from a permalink (…/p/<code>/ or …/reel/<code>/). */
export function shortcodeOf(permalink: string): string | undefined {
  return permalink.match(/instagram\.com\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/)?.[1];
}

const COLLECTION_WORDS: [RegExp, string][] = [
  [/\b(office|work|meeting|formal|corporate|desk)/i, 'workwear'],
  [/\b(dinner|date|party|evening|wedding|festive|occasion|night)/i, 'occasion'],
  [/\b(brunch|weekend|casual|coffee|day out|outing|vacation|holiday)/i, 'weekend'],
];

/** Caption text before the shop list and hashtags, as plain paragraphs. */
function story(caption: string): string[] {
  const cut = caption.search(/🛍|#\w|Shop the Look|Follow @/i);
  return (cut >= 0 ? caption.slice(0, cut) : caption)
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

const clean = (s: string) =>
  s
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}♡]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * The caption's story as paragraphs, each a list of lines (emoji removed), for
 * a post shown as text rather than as a look, such as the welcome post.
 */
export function captionStory(caption: string): string[][] {
  // A 🛍 bullet in the text ("🛍️ Fashion finds") is not the shop list: cut only at "Shop the Look".
  const cut = caption.search(/#\w|Shop the Look|Follow @/i);
  return (cut >= 0 ? caption.slice(0, cut) : caption)
    .split(/\n\s*\n/)
    .map((p) => p.split('\n').map(clean).filter(Boolean))
    .filter((lines) => lines.length > 0);
}

/** Text of at most `max` characters, ending at a full sentence where there is one. */
function wholeSentences(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.match(/^.*[.!?](?=\s)/s)?.[0] ?? `${cut.replace(/\s+\S*$/, '')}…`;
}

export interface CaptionLookText {
  title: string;
  dek: string;
  description: string;
  collections: string[];
}

export function captionLookText(caption: string): CaptionLookText {
  const paras = story(caption).map(clean).filter(Boolean);
  const first = paras[0] ?? 'Today’s outfit';
  const titleText = first.length > 70 ? `${first.slice(0, 67).replace(/\s+\S*$/, '')}…` : first;
  const rest = paras.slice(1).filter((p) => !/breakdown:?$/i.test(p));
  const dek = rest[0] ?? first;
  const description = (rest.length > 1 ? rest.slice(1) : rest).join(' ').replace(/^- /, '').replace(/ - /g, ' · ') || first;
  const collections = COLLECTION_WORDS.filter(([re]) => re.test(caption)).map(([, slug]) => slug);
  return { title: titleText.replace(/[!.,]+$/, ''), dek, description: wholeSentences(description, 600), collections };
}

export function postIso(post: InstagramPost): string {
  const t = Date.parse(post.timestamp.replace(/([+-]\d{2})(\d{2})$/, '$1:$2'));
  return Number.isNaN(t) ? new Date(0).toISOString() : new Date(t).toISOString();
}
