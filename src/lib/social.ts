/** The owner's social accounts. One place to change a handle. */
export const INSTAGRAM = {
  handle: 'theootdgirl_',
  url: 'https://www.instagram.com/theootdgirl_/',
} as const;

/**
 * Posts on the current account, by the shortcode the catalog and snapshot know
 * them by. Posts up to 13 December 2026 use shortcodes from the previous
 * account, so a post without an entry here links to the profile (ADR 0018). To
 * link a post directly, add `<shortcode>: '<post URL on this account>'`.
 */
const POST_URLS: Record<string, string> = {
  Dhga3g9gXwx: 'https://www.instagram.com/p/Dhga3g9gXwx/',
  DhhsVs4AgN3: 'https://www.instagram.com/p/DhhsVs4AgN3/',
  'Dhi2GdLg-og': 'https://www.instagram.com/p/Dhi2GdLg-og/',
  DhkmHdTODpE: 'https://www.instagram.com/p/DhkmHdTODpE/',
};

/** Where "see it on Instagram" goes for a post. */
export function postUrl(shortcode: string | undefined): string {
  return (shortcode && POST_URLS[shortcode]) || INSTAGRAM.url;
}
