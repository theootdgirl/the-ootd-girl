// Daily price and stock check for every piece (ADR 0011): Myntra, plus
// Littlebox (Shopify product JSON) and Nykaa Fashion (the page's schema.org data).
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
  return { price, mrp: Number.isSafeInteger(mrp) ? mrp : price, inStock };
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
  const ids = [...jobs.keys()];
  const data = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{}'));
  const now = new Date().toISOString();
  let ok = 0;
  const failed = [];

  for (const [n, id] of ids.entries()) {
    if (n > 0) await sleep(PAUSE_MS);
    try {
      const { price, mrp, inStock } = await jobs.get(id)();
      const prev = data[id];
      const entry = { price, mrp, inStock, checkedAt: now, droppedFrom: prev?.droppedFrom ?? null, droppedAt: prev?.droppedAt ?? null };
      if (prev && price < prev.price) {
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
