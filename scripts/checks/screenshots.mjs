// Captures design-acceptance screenshots (blueprint section 4) from a running
// dev server. Usage: npm run dev, then node scripts/checks/screenshots.mjs [outDir]
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const base = process.env.BASE_URL ?? 'http://localhost:4321';
const out = process.argv[2] ?? 'docs/evidence/screenshots';
const sizes = [
  [360, 800],
  [390, 844],
  [768, 1024],
  [1440, 900],
];
const pages = [
  ['home', '/'],
  ['look', '/looks/the-power-suit-001'],
  ['collection', '/collections/workwear'],
  ['search', '/search?q=dress'],
  ['saved', '/saved'],
];

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });
for (const [w, h] of sizes) {
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    isMobile: w < 768,
    hasTouch: w < 768,
  });
  await context.route(/^https:\/\/fixture\.example\//, (r) => r.abort());
  const page = await context.newPage();
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: 'networkidle' });
    // Scroll through so lazy images load before the full-page capture.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `${out}/${name}-${w}x${h}.png`, fullPage: true });
  }
  await context.close();
}
await browser.close();
console.log(`Saved ${sizes.length * pages.length} screenshots to ${out}`);
