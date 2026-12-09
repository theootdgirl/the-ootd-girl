# ADR 0008 — Real looks from Instagram replace the demo catalogue

**Date:** 2026-12-10 · **Status:** accepted (owner: "remove all the demo items from the site and use the instagram page … update the website with everything we have so far", "fetch more photos from the actual product link", "the first photo for each post should be the one of the instagram post")

## Decision

- The fictional demo looks, brands, prices and `fixture.example` links are gone. `src/data/fixtures.ts` now holds the owner's 4 outfit posts from @the.ootd.girl (the 5th post is a welcome illustration, not a look). `DATA_MODE` is `live`, so the demo banner and `noindex` are gone and links must pass the Myntra host allowlist.
- Posts were read from the public profile page without logging in, by hand in a browser, once. There is no automated scraping; the daily feed still waits on Behold (ADR 0007).
- Look photos are the owner's own post images, resized to 3:4 webp in `public/looks/` (`scripts/looks/make-look-images.cjs`). Instagram marks them "AI content", so `aiGenerated` is true and the look page says "AI-assisted image".
- Pieces are the "Shop the Look" Myntra links from each caption, kept exactly as posted. Brand, name, price and up to 5 product photos were read from each Myntra product page on 2026-12-10. Product photos are hot-linked from `assets.myntassets.com` at a requested size, never copied. The CSP `img-src` allows that host instead of Unsplash.
- Prices are shown as "₹x on Myntra" for 14 days from the check date, then fall back to "Check price on Myntra" until refreshed.
- The look page shows the Instagram post photo first (with hotspots), then each piece's product photos in a swipeable strip. Shop and saved cards use the first product photo and show the second on hover.

## Consequences

- Links are the owner's plain Myntra links, not affiliate-tagged yet. Add the affiliate tag once the Myntra programme approves.
- Myntra product photos remain the retailer's; they are shown only to sell that product, linked to its page.
- New posts need a data update until the Instagram feed is connected.
