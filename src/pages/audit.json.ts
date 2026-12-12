/**
 * Build-time self-check, read by scripts/checks/audit-site.mjs after each build:
 * every synced Instagram post with shop links must be a look, and every shop link must have a
 * product photo and a price on the page.
 */
import { hasShopLinks, listLooks } from '@/lib/catalog';
import { listInstagramPosts } from '@/lib/instagram';
import { shortcodeOf } from '@/lib/instagram-looks';

export const prerender = true;

export function GET() {
  const looks = listLooks();
  const inLooks = new Set(looks.map((l) => shortcodeOf(l.instagram)));
  const posts = listInstagramPosts();
  const missingPosts = posts.filter((p) => hasShopLinks(p.caption) && !inLooks.has(shortcodeOf(p.permalink))).map((p) => p.permalink);
  const pieces = looks.flatMap((look) =>
    look.items
      .filter((item) => item.href && (item.images.length === 0 || item.pricePaise === null))
      .map((item) => ({
        look: look.code,
        piece: `${item.brand} ${item.label}`,
        shop: item.merchant.name,
        missing: [item.images.length === 0 && 'photo', item.pricePaise === null && 'price'].filter(Boolean),
      })),
  );
  return new Response(JSON.stringify({ looks: looks.length, posts: posts.length, missingPosts, pieces }, null, 2), {
    headers: { 'content-type': 'application/json' },
  });
}
