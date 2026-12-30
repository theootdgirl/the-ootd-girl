import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Wait until eager (client:load) islands have hydrated; client:visible ones wait for scroll. */
async function hydrated(page: import('@playwright/test').Page) {
  await page.waitForFunction(() => document.querySelectorAll('astro-island[client="load"][ssr]').length === 0);
}

// Never let a test navigate to a retailer or fixture destination.
test.beforeEach(async ({ context, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await context.route(
    /^https:\/\/(fixture\.example|www\.amazon\.in|amzn\.in|www\.myntra\.com|www\.nykaafashion\.com|littleboxindia\.com|www\.ajio\.com|ajioapps\.onelink\.me|www\.meesho\.com|www\.uniqlo\.com|www\.instagram\.com|hits\.sh)\//,
    (route) => route.abort(),
  );
});

test('Instagram landing → look → hotspot → retailer link', async ({ page }) => {
  await page.goto('/?utm_source=instagram');
  await page.getByRole('link', { name: /Navy, the New Power Neutral, look OOTD-0001/ }).click();
  await expect(page).toHaveURL(/\/looks\/navy-power-neutral-0001$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Navy, the New Power Neutral' })).toBeVisible();
  await expect(page.getByText('Affiliate disclosure:')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Find this post on Instagram' })).toHaveAttribute(
    'href',
    'https://www.instagram.com/theootdgirl_/',
  );
  await hydrated(page);

  await page.getByRole('button', { name: /Item 1: Formal Dress/ }).click();
  const row = page.locator('#item-my-32825100');
  await expect(row).toBeFocused();
  await expect(row.getByRole('img')).toHaveCount(5);

  const link = row.getByRole('link', { name: /View on Myntra/ });
  await expect(link).toHaveAttribute('href', 'https://www.myntra.com/mailers/dresses/martini/martini-formal-dress/32825100/buy');
  await expect(link).toHaveAttribute('rel', /sponsored/);
});
test('links to the Instagram profile', async ({ page }) => {
  await page.goto('/');
  const ig = page.getByRole('link', { name: /The OOTD Girl on Instagram/ });
  await expect(ig).toHaveAttribute('href', 'https://www.instagram.com/theootdgirl_/');
  await expect(ig).toHaveAttribute('rel', /noopener/);
  await expect(page.getByRole('link', { name: /Follow @theootdgirl_/ }).first()).toBeVisible();
});
test('every hotspot has a matching list entry', async ({ page }) => {
  await page.goto('/looks/teal-tie-neck-0004');
  const dots = page.getByRole('button', { name: /^Item \d+:/ });
  const rows = page.locator('section[aria-labelledby="pieces-heading"] > ol > li');
  await expect(rows).toHaveCount(5);
  await expect(dots).toHaveCount(5);
  await expect(page.locator('#item-my-33829037')).toContainText(/₹[\d,]+ on Myntra/);
});

test('save a piece and see it on the saved page', async ({ page }) => {
  await page.goto('/looks/blush-and-burgundy-0003');
  await hydrated(page);
  await page.getByRole('button', { name: 'Save Maroon Straight Skirt' }).click();
  await expect(page.getByRole('button', { name: 'Remove Maroon Straight Skirt from saved' })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/saved');
  await hydrated(page);
  await expect(page.getByText('Maroon Straight Skirt')).toBeVisible();
  await page.getByRole('button', { name: 'Remove Maroon Straight Skirt from saved' }).click();
  await expect(page.getByText('Nothing saved yet')).toBeVisible();
});
test('search by look code and filter', async ({ page }) => {
  await page.goto('/search?q=OOTD-0003');
  await expect(page.getByRole('status')).toHaveText(/1 look found/);
  await expect(page.locator('[data-search-card]:visible')).toHaveCount(1);
  await expect(page.locator('[data-search-card]:visible')).toContainText('Blush & Burgundy');
  await page.goto('/shop?merchant=myntra&collection=occasion');
  await expect(page.getByRole('status')).toContainText('found');
  // Budget and colour filters: ₹1,000–1,999 in black is only the Carlton London pumps.
  await page.goto('/shop?budget=1000-2000&colour=black');
  await expect(page.locator('[data-piece]:visible')).toHaveCount(1);
  await page.goto('/shop?colour=black&sort=price-asc');
  await expect(page.locator('[data-piece]:visible').first()).toContainText('Self-Designed Pencil Knee-Length Skirt');
  await page.goto('/search?q=%3Cscript%3Ealert(1)%3C%2Fscript%3E');
  await expect(page.getByText('No looks match that')).toBeVisible();
});

test('unknown pages 404', async ({ page }) => {
  const missing = await page.goto('/nope');
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: /This look has left the building/ })).toBeVisible();
});

for (const path of [
  '/',
  '/looks/teal-tie-neck-0004',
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
