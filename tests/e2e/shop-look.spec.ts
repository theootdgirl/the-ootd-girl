import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Wait until eager (client:load) islands have hydrated; client:visible ones wait for scroll. */
async function hydrated(page: import('@playwright/test').Page) {
  await page.waitForFunction(() => document.querySelectorAll('astro-island[client="load"][ssr]').length === 0);
}

// Never let a test navigate to a retailer or fixture destination.
test.beforeEach(async ({ context, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await context.route(/^https:\/\/(fixture\.example|www\.amazon\.in|www\.myntra\.com)\//, (route) => route.abort());
});

test('Instagram landing → look → hotspot → retailer link', async ({ page }) => {
  await page.goto('/?utm_source=instagram');
  await page.getByRole('link', { name: /The Power Suit, look OOTD-0001/ }).click();
  await expect(page).toHaveURL(/\/looks\/the-power-suit-001$/);
  await expect(page.getByRole('heading', { level: 1, name: 'The Power Suit' })).toBeVisible();
  await expect(page.getByText('Affiliate disclosure').first()).toBeVisible();
  await expect(page.getByText(/Photo: Nassim Boughazi/)).toBeVisible();
  await hydrated(page);

  await page.getByRole('button', { name: /Item 1: Double-breasted black blazer/ }).click();
  const row = page.locator('#item-fx-0001-1');
  await expect(row).toBeFocused();

  const link = row.getByRole('link', { name: /View on Myntra/ });
  await expect(link).toHaveAttribute('href', 'https://fixture.example/myntra/product/FX-MY-1001?ref=fixture-only');
  await expect(link).toHaveAttribute('rel', /sponsored/);
});

test('links to the Instagram profile', async ({ page }) => {
  await page.goto('/');
  const ig = page.getByRole('link', { name: /The OOTD Girl on Instagram/ });
  await expect(ig).toHaveAttribute('href', 'https://www.instagram.com/the.ootd.girl/');
  await expect(ig).toHaveAttribute('rel', /noopener/);
  await expect(page.getByRole('link', { name: /Follow @the\.ootd\.girl/ }).first()).toBeVisible();
});
test('every hotspot has a matching list entry', async ({ page }) => {
  await page.goto('/looks/mulmul-morning-005');
  const dots = page.getByRole('button', { name: /^Item \d+:/ });
  const rows = page.locator('section[aria-labelledby="pieces-heading"] li');
  await expect(dots).toHaveCount(await rows.count());
  // Disabled link shows no CTA.
  await expect(page.locator('#item-fx-0005-3').getByRole('link')).toHaveCount(0);
  await expect(page.locator('#item-fx-0005-3')).toContainText('Link not available');
});

test('expired price falls back to "Check price"', async ({ page }) => {
  await page.goto('/looks/the-power-suit-001');
  await expect(page.locator('#item-fx-0001-2')).toContainText('Demo price ₹1,899');
  await expect(page.locator('#item-fx-0001-3')).toContainText('Check price on Amazon');
});

test('save a piece and see it on the saved page', async ({ page }) => {
  await page.goto('/looks/navy-off-duty-003');
  await hydrated(page);
  await page.getByRole('button', { name: 'Save Black satin slip mini dress' }).click();
  await expect(page.getByRole('button', { name: 'Remove Black satin slip mini dress from saved' })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/saved');
  await hydrated(page);
  await expect(page.getByText('Black satin slip mini dress')).toBeVisible();
  await page.getByRole('button', { name: 'Remove Black satin slip mini dress from saved' }).click();
  await expect(page.getByText('Nothing saved yet')).toBeVisible();
});

test('search by look code and filter', async ({ page }) => {
  await page.goto('/search?q=OOTD-0003');
  await expect(page.getByRole('status')).toHaveText(/1 look found/);
  await expect(page.locator('[data-search-card]:visible')).toHaveCount(1);
  await expect(page.locator('[data-search-card]:visible')).toContainText('Navy, Off Duty');
  await page.goto('/shop?merchant=amazon-in&collection=occasion');
  await expect(page.getByRole('status')).toContainText('found');
  // Budget and colour filters: ₹1,000–1,999 in black is the trousers and the slip dress.
  await page.goto('/shop?budget=1000-2000&colour=black');
  await expect(page.locator('[data-piece]:visible')).toHaveCount(2);
  await page.goto('/shop?colour=black&sort=price-asc');
  await expect(page.locator('[data-piece]:visible').first()).toContainText('Black cat-eye sunglasses');
  await page.goto('/search?q=%3Cscript%3Ealert(1)%3C%2Fscript%3E');
  await expect(page.getByText('No looks match that')).toBeVisible();
});

test('drafts are not public and unknown pages 404', async ({ page }) => {
  const draft = await page.goto('/looks/draft-not-public-009');
  expect(draft?.status()).toBe(404);
  const missing = await page.goto('/nope');
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: /This look has left the building/ })).toBeVisible();
});

for (const path of [
  '/',
  '/looks/the-power-suit-001',
  '/collections/workwear',
  '/shop',
  '/search?q=dress',
  '/saved',
  '/affiliate-disclosure',
]) {
  test(`no serious accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });

  test(`no horizontal overflow on ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
