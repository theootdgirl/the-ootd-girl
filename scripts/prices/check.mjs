// Daily price and stock check for the Myntra pieces (ADR 0011).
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

async function main() {
  const src = await readFile(FIXTURES, 'utf8');
  const ids = [...new Set([...src.matchAll(/merchant: 'myntra',\s*externalId: '(\d+)'/g)].map((m) => m[1]))];
  const data = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{}'));
  const now = new Date().toISOString();
  let ok = 0;
  const failed = [];

  for (const [n, id] of ids.entries()) {
    if (n > 0) await sleep(PAUSE_MS);
    try {
      const { price, mrp, inStock } = await readProduct(id);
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
