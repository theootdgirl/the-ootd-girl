/**
 * Build-time self-check, read by scripts/checks/audit-site.mjs after each build:
 * every synced Instagram post with shop links must be a look, and every shop link must have a
 * product photo and a price on the page.
 */
import { LOOKS } from '@/data/fixtures';
import { hasShopLinks, listLooks } from '@/lib/catalog';
import { listInstagramPosts } from '@/lib/instagram';
import { shortcodeOf } from '@/lib/instagram-looks';

export const prerender = true;

export function GET() {
  const looks = listLooks();
  const handMade = new Set(LOOKS.filter((l) => l.state === 'published').map((l) => shortcodeOf(l.photo.permalink)));
  const itemIds = looks.flatMap((l) => l.items.map((i) => i.id));
  const posts = listInstagramPosts();
  const missingPosts = posts
    .filter(
      (p) => hasShopLinks(p.caption) && !handMade.has(shortcodeOf(p.permalink)) && !itemIds.some((id) => id.startsWith(`ig-${p.id}-`)),
    )
    .map((p) => p.permalink);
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
