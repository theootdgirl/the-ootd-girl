# Product

<!-- impeccable:product-schema 1 -->

_Written 2026-12-11 from the repository, the owner's messages in the project thread and the live site. Facts marked (inferred) were not confirmed by the owner in a question round; the owner asked for the redesign to go ahead without waiting._

## Platform

web

## Users

Women in India who follow @theootdgirl_ on Instagram, mostly on their phones. They saw an outfit post, liked a piece, and want to find and buy it (or something close) without hunting. (inferred from the site's purpose and the Instagram-first traffic)

Secondary: new visitors who land from search or a shared link and browse looks and pieces by occasion, budget and colour. (inferred)

## Product Purpose

The OOTD Girl turns each Instagram outfit post into a shoppable page: the post photo with numbered markers on each piece, and for every piece the retailer link, price and product photos. A boutique view lists every piece across all looks with filters. Success is a follower going from a post to the right product page in a tap or two. The site earns through retailer affiliate links once programmes are joined.

## Positioning

Every look is the owner's own daily outfit post, mapped piece by piece to real products she chose and linked herself, with a look code (OOTD-0001) that ties the Instagram post to its page. A generic deals or fashion site cannot copy the owner's own looks or her curation.

## Operating Context

- Visitors arrive from Instagram (bio link, captions with look codes), almost always on a phone.
- The owner posts outfit graphics on Instagram ("Today's OOTD" infographic style, labelled AI content by Instagram) with "Shop the Look" Myntra links in the caption. New looks are added to `src/data/fixtures.ts` by hand until an Instagram feed is connected.
- Prices and stock are checked nightly at 02:30 IST from the owner's PC and pushed to the site.
- Hosted on GitHub Pages (static Astro build). Production on another host is planned but not decided.

## Capabilities and Constraints

- Astro 7 static site, React 19 islands, Tailwind 4, TypeScript. Must keep working on GitHub Pages under the `/the-ootd-girl` base path.
- Pages: home, look page (shop the look with hotspots), shop (boutique with occasion, budget, colour, merchant filters and sort), occasions (collections), search, saved (local storage, no accounts), about, legal pages, 404.
- Retailers: Myntra now, Amazon allowed. Links are validated against a host allowlist and open in a new tab with `rel="sponsored noopener"`.
- Product photos are hot-linked from Myntra's CDN, never re-hosted. Look photos are the owner's own posts.
- "Price dropped" and "Out of stock" tags come from the nightly check; stale prices hide themselves.
- Inline affiliate notices are switched off (`SHOW_AFFILIATE_NOTICES`) until affiliate links go live; they must come back then.
- Public visit counter (hits.sh badge) in the footer, which the owner wants visible.
- Keep CPU use low: no heavy client-side effects, minimal JavaScript.
- Accessibility: WCAG 2.2 AA (axe checks in the test suite), 44px touch targets, reduced-motion respected.

## Brand Commitments

- Name: The OOTD Girl. Handle @theootdgirl_. Tagline in use: "Your daily dose of style" and "Find the look you saw. Shop the pieces you love."
- The owner's round Instagram badge (`public/brand/badge-*.webp`) is the brand mark and must stay.
- Owner's stated preferences: pastel colours that are easy on the eyes, not black and white; nothing that looks amateur or "like a typical AI-built site"; not a magazine look; a mix of shoppable feed and boutique store; headings must be easy to read (she rejected a thin high-contrast serif); looks shown 2 per row on mobile, the same as products; the Instagram post photo comes first on a look, then product photos.
- Do not show the owner's real name or likeness beyond her own posts and badge.

## Evidence on Hand

- 4 real looks (OOTD-0001 to 0004) with 14 Myntra pieces, photos and prices in `src/data/fixtures.ts` and `src/data/prices.json`; look images in `public/looks/`.
- Instagram profile https://www.instagram.com/theootdgirl_/ (since 2026-12-24; replaces the lost account the.ootd.girl).
- No testimonials, press, follower milestones or sales figures exist. Do not invent them.

## Product Principles

1. The post comes first: every page starts from the outfit she actually wore.
2. One tap to the product: never make a follower hunt for a link, price or size.
3. Honest shopping: real prices with their check date, clear "similar" vs "exact", no fake urgency.
4. Light and quick on a phone: low data, low CPU, readable at a glance.

## Accessibility & Inclusion

WCAG 2.2 AA, enforced by axe in the end-to-end tests. Reduced motion respected. Indian English, rupee formatting (₹1,034).
