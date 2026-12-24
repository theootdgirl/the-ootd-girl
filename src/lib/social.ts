/** The owner's social accounts. One place to change a handle. */
export const INSTAGRAM = {
  handle: 'theootdgirl_',
  url: 'https://www.instagram.com/theootdgirl_/',
} as const;

/**
 * Posts on the current account, by the shortcode the catalog and snapshot know
 * them by. Those shortcodes belong to the previous account, so a post without
 * an entry here links to the profile (ADR 0018). To link a post directly, add
 * `<old shortcode>: '<new post URL>'`.
 */
const POST_URLS: Record<string, string> = {};

/** Where "see it on Instagram" goes for a post. */
export function postUrl(shortcode: string | undefined): string {
  return (shortcode && POST_URLS[shortcode]) || INSTAGRAM.url;
}
