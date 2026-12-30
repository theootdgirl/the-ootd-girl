import { defineMiddleware } from 'astro:middleware';

/**
 * Security headers for server-rendered responses. Static assets get the same
 * set from public/_headers. CSP starts in report-only mode until verified
 * against Astro's island scripts (see blueprint section 10).
 */
const CSP = [
  "default-src 'self'",
  "img-src 'self' data: https://assets.myntassets.com https://adn-static1.nykaa.com https://cdn.shopify.com https://assets-jiocdn.ajio.com https://assets.ajio.com https://images.meesho.com https://image.uniqlo.com https://hits.sh",
  "font-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const h = response.headers;
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  h.set('X-Frame-Options', 'DENY');
  h.set('Content-Security-Policy-Report-Only', CSP);
  if (context.url.pathname.startsWith('/admin') || context.url.pathname.startsWith('/api/admin')) {
    h.set('Cache-Control', 'private, no-store');
    h.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
});
