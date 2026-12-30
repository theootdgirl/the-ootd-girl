/**
 * Merchant URL validation. Syntax and host checks only: a passing URL is
 * NOT proof of program approval or that attribution works.
 */

export type MerchantSlug = 'amazon-in' | 'myntra' | 'nykaa-fashion' | 'littlebox' | 'ajio' | 'meesho' | 'uniqlo';
export type DataMode = 'fixture' | 'live';

/** Exact host allowlists for real merchants. No suffix or wildcard matching. */
const LIVE_HOSTS: Record<MerchantSlug, readonly string[]> = {
  // amzn.in is Amazon India's own short-link domain, used by the app's Share button.
  'amazon-in': ['www.amazon.in', 'amazon.in', 'amzn.in'],
  myntra: ['www.myntra.com', 'myntra.com'],
  'nykaa-fashion': ['www.nykaafashion.com', 'nykaafashion.com'],
  littlebox: ['littleboxindia.com', 'www.littleboxindia.com'],
  // AJIO shares app links on its AppsFlyer OneLink domain.
  ajio: ['www.ajio.com', 'ajio.com', 'ajioapps.onelink.me'],
  meesho: ['www.meesho.com', 'meesho.com'],
  uniqlo: ['www.uniqlo.com'],
};

/** Fixture links point at a reserved example domain so they can never earn or leak. */
export const FIXTURE_HOST = 'fixture.example';

export type ValidationResult = { ok: true; url: string } | { ok: false; reason: string };

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001f\u007f\s]/;
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

export function validateMerchantUrl(raw: string, merchant: MerchantSlug, mode: DataMode = 'live'): ValidationResult {
  if (typeof raw !== 'string' || raw.length === 0) return fail('empty');
  if (raw.length > 2048) return fail('too long');
  if (CONTROL_CHARS.test(raw)) return fail('control or whitespace characters');

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return fail('not a URL');
  }

  if (url.protocol !== 'https:') return fail('must be https');
  if (url.username || url.password) return fail('credentials in URL');
  if (url.port !== '') return fail('nonstandard port');

  const host = url.hostname.toLowerCase();
  if (IPV4.test(host) || host.startsWith('[')) return fail('IP literal host');
  if (host.split('.').some((label) => label.startsWith('xn--'))) return fail('punycode host');
  // URL parsing converts unicode hosts to punycode, so the check above also covers them.

  const allowed = mode === 'fixture' ? [FIXTURE_HOST] : LIVE_HOSTS[merchant];
  if (!allowed.includes(host)) return fail(`host not allowed for ${merchant}`);

  // Return the input exactly as given so tracking parameters are never rewritten.
  return { ok: true, url: raw };
}

function fail(reason: string): ValidationResult {
  return { ok: false, reason };
}
