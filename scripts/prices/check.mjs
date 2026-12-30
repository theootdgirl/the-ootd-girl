// Daily price and stock check for every piece (ADR 0011): Myntra, plus
// Littlebox (Shopify product JSON) and Nykaa Fashion (the page's schema.org data).
// Since ADR 0016 it also covers every shop link in the synced Instagram
// captions (read from the live site's shop-links.json, since the captions
// only exist at build time), including AJIO and Meesho share links, and it
// saves each product's photos, name and brand next to its price.
//
// Runs in GitHub Actions before each build, so the owner's PC can be off.
// For every Myntra product ID in src/data/fixtures.ts it reads the public
// product page, takes the selling price and stock flag from the page's own
// data, and updates src/data/prices.json, which is committed back to the repo
// so the next run can tell when a price dropped.
//
// Polite by design: one request at a time with a pause between, a normal
// browser user agent, and no retries. A page that fails keeps yesterday's data
// and its old check date, so stale prices expire on the site by themselves.
// Always exits 0: a blocked check must never stop the site from deploying.
import { readFile, writeFile } from 'node:fs/promises';

const FIXTURES = 'src/data/fixtures.ts';
const OUT = 'src/data/prices.json';
const PAUSE_MS = 2500;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

const SHOP_LINKS_URL = process.env.SHOP_LINKS_URL ?? 'https://theootdgirl.github.io/the-ootd-girl/shop-links.json';
const PHOTO_HOSTS = ['assets-jiocdn.ajio.com', 'assets.ajio.com', 'images.meesho.com', 'image.uniqlo.com'];
const MAX_PHOTOS = 4;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Myntra CDN paths after assets/images/, in page order, without duplicates. */
function myntraPhotos(media) {
  const paths = [...JSON.stringify(media ?? {}).matchAll(/assets\/images\/([A-Za-z0-9/_.-]+\.jpg)/g)].map((m) => m[1]);
  return [...new Set(paths)].filter((p) => !p.includes('..')).slice(0, MAX_PHOTOS);
}

/** AJIO, Meesho or Uniqlo: follow the share link, then read the page's schema.org Product or Open Graph data. */
async function readPage(url) {
  const res = await fetch(url, {
    redirect: 'follow',
    headers: { 'user-agent': UA, accept: 'text/html', 'accept-language': 'en-IN,en;q=0.9' },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const meta = (prop) =>
    html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']+)["']`, 'i'))?.[1] ??
    html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${prop}["']`, 'i'))?.[1];
  let name = meta('og:title');
  let brand;
  let price = Math.round(Number(meta('product:price:amount') ?? NaN));
  let inStock = true;
  let images = [meta('og:image')].filter(Boolean);
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>(.*?)<\/script>/gs)) {
    let d;
    try {
      d = JSON.parse(m[1]);
    } catch {
      continue;
    }
    const product = [d, ...(Array.isArray(d['@graph']) ? d['@graph'] : [])].find((x) => x && x['@type'] === 'Product');
    if (!product) continue;
    name = product.name ?? name;
    brand = typeof product.brand === 'string' ? product.brand : product.brand?.name;
    const offer = Array.isArray(product.offers) ? product.offers[0] : product.offers;
    if (offer?.price) price = Math.round(Number(offer.price));
    if (offer?.availability) inStock = /InStock/.test(String(offer.availability));
    images = [...(Array.isArray(product.image) ? product.image : [product.image]), ...images].filter(Boolean);
    break;
  }
  const photos = [...new Set(images.map((s) => String(s).replace(/^\/\//, 'https://')))]
    .filter((s) => {
      try {
        const u = new URL(s);
        return u.protocol === 'https:' && PHOTO_HOSTS.includes(u.hostname) && /\.(jpe?g|png|webp|avif)$/i.test(u.pathname);
      } catch {
        return false;
      }
    })
    .map((s) => s.split('?')[0])
    .slice(0, MAX_PHOTOS);
  const clean = (s) =>
    s
      ? String(s)
          .replace(/\s+/g, ' ')
          .replace(/\s*[|:-]\s*(Buy|Shop).*$/i, '')
          .replace(/\s*\|\s*UNIQLO\b.*$/i, '')
          .trim()
          .slice(0, 120)
      : undefined;
  if (!photos.length && !(price > 0)) throw new Error('no product data on page');
  return {
    price: Number.isSafeInteger(price) && price > 0 ? price : null,
    mrp: Number.isSafeInteger(price) && price > 0 ? price : null,
    inStock,
    photos,
    name: clean(name),
    brand: clean(brand),
  };
}

async function readShopLinks() {
  try {
    const res = await fetch(SHOP_LINKS_URL, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const links = await res.json();
    return Array.isArray(links) ? links : [];
  } catch (e) {
    console.log(`::warning::Price check: could not read the caption shop links (${e.message}).`);
    return [];
  }
}

async function readProduct(id) {
  const res = await fetch(`https://www.myntra.com/${id}`, {
    headers: { 'user-agent': UA, accept: 'text/html', 'accept-language': 'en-IN,en;q=0.9' },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const json = html.match(/window\.__myx\s*=\s*(\{.*?\})\s*<\/script>/s)?.[1];
  if (!json) throw new Error('no product data on page');
  const p = JSON.parse(json).pdpData;
  if (!p || String(p.id) !== String(id)) throw new Error('product data did not match');
  const price = Number(p.price?.discounted ?? p.price?.mrp);
  const mrp = Number(p.price?.mrp);
  if (!Number.isSafeInteger(price) || price <= 0) throw new Error('no price');
  const sizes = Array.isArray(p.sizes) ? p.sizes : [];
  const inStock = !p.flags?.outOfStock && (sizes.length === 0 || sizes.some((s) => s.available));
  return {
    price,
    mrp: Number.isSafeInteger(mrp) ? mrp : price,
    inStock,
    photos: myntraPhotos(p.media),
    name: typeof p.name === 'string' ? p.name.slice(0, 120) : undefined,
    brand: typeof p.brand?.name === 'string' ? p.brand.name.slice(0, 60) : undefined,
  };
}

async function readLittlebox(handle) {
  const res = await fetch(`https://littleboxindia.com/products/${encodeURIComponent(handle)}.js`, {
    headers: { 'user-agent': UA, accept: 'application/json' },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const j = await res.json();
  const price = Math.round(Number(j.price) / 100);
  const mrp = Math.round(Number(j.compare_at_price || j.price) / 100);
  if (!Number.isSafeInteger(price) || price <= 0) throw new Error('no price');
  return { price, mrp: Math.max(mrp, price), inStock: Boolean(j.available) };
}

async function readNykaa(url) {
  const res = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'text/html', 'accept-language': 'en-IN,en;q=0.9' },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) {
    let d;
    try {
      d = JSON.parse(m[1]);
    } catch {
      continue;
    }
    if (d['@type'] !== 'Product' || !d.offers) continue;
    const price = Math.round(Number(d.offers.price));
    if (!Number.isSafeInteger(price) || price <= 0) throw new Error('no price');
    return { price, mrp: price, inStock: /InStock/.test(String(d.offers.availability)) };
  }
  throw new Error('no product data on page');
}

async function main() {
  const src = await readFile(FIXTURES, 'utf8');
  const jobs = new Map();
  for (const m of src.matchAll(/merchant: 'myntra',\s*externalId: '(\d+)'/g)) jobs.set(m[1], () => readProduct(m[1]));
  for (const m of src.matchAll(/merchant: 'littlebox',\s*externalId: '([a-z0-9-]+)'/g))
    jobs.set(`littlebox:${m[1]}`, () => readLittlebox(m[1]));
  for (const m of src.matchAll(/merchant: 'nykaa-fashion',\s*externalId: '(\d+)',\s*url: '(https:\/\/www\.nykaafashion\.com\/[^']+)'/g))
    jobs.set(`nykaa-fashion:${m[1]}`, () => readNykaa(m[2]));
  for (const link of await readShopLinks()) {
    if (typeof link?.key !== 'string' || jobs.has(link.key)) continue;
    if (link.merchant === 'myntra' && /^\d+$/.test(link.externalId)) jobs.set(link.key, () => readProduct(link.externalId));
    else if (['ajio', 'meesho', 'uniqlo'].includes(link.merchant) && /^https:\/\//.test(link.url))
      jobs.set(link.key, () => readPage(link.url));
  }
  const ids = [...jobs.keys()];
  const data = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{}'));
  const now = new Date().toISOString();
  let ok = 0;
  const failed = [];

  for (const [n, id] of ids.entries()) {
    if (n > 0) await sleep(PAUSE_MS);
    try {
      const { price, mrp, inStock, photos, name, brand } = await jobs.get(id)();
      const prev = data[id];
      // A price read by hand stays when the page gives this check no price (Uniqlo).
      if (price === null && prev?.manual) {
        failed.push(`${id} (no price on page; kept the one read by hand)`);
        continue;
      }
      const entry = { price, mrp, inStock, checkedAt: now, droppedFrom: prev?.droppedFrom ?? null, droppedAt: prev?.droppedAt ?? null };
      if (photos?.length || prev?.photos) entry.photos = photos?.length ? photos : prev.photos;
      if (name || prev?.name) entry.name = name ?? prev.name;
      if (brand || prev?.brand) entry.brand = brand ?? prev.brand;
      if (price === null || prev?.price == null) {
        // no comparison possible
      } else if (prev && price < prev.price) {
        entry.droppedFrom = prev.price;
        entry.droppedAt = now;
      } else if (prev && price > prev.price) {
        entry.droppedFrom = null;
        entry.droppedAt = null;
      }
      data[id] = entry;
      ok++;
    } catch (e) {
      failed.push(`${id} (${e.message})`);
    }
  }

  const sorted = Object.fromEntries(Object.entries(data).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(OUT, JSON.stringify(sorted, null, 2) + '\n');
  console.log(`Price check: ${ok} of ${ids.length} products updated.`);
  if (failed.length) console.log(`::warning::Price check could not read ${failed.length} products: ${failed.join(', ')}`);
}

main().catch((e) => {
  console.log(`::warning::Price check skipped (${e.message}).`);
  process.exitCode = 0;
});
