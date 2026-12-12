# 0016: Photos and prices for caption shop links

Date: 2026-12-12. Status: accepted.

## Context

Synced looks (ADR 0015) list the pieces from each caption, but the cloud build cannot reach Myntra, AJIO or Meesho. So new pieces had no photo and no price unless they already appeared in a hand-made look.

## Decision

- The build publishes `shop-links.json` (every valid shop link in the synced captions) with the site.
- The nightly check on the owner's PC (`scripts/prices/check.mjs`, ADR 0011) reads that file, checks those products as well as the hand-made ones, and saves each product's photos, name and brand in `src/data/prices.json` next to its price. Myntra comes from the product page data. AJIO and Meesho share links are followed to the product page and read from its schema.org Product or Open Graph tags. Only photos on the shops' own CDNs are kept.
- Synced pieces use those photos (and AJIO/Meesho names), and the CSP and image helper allow the AJIO and Meesho CDNs.

## Consequences

A new post gets photos and prices after the next nightly check (02:30 IST), or sooner if the check is run by hand. If a shop blocks the check, the piece keeps its link and shows "Check price".
