# ADR 0006 — Shoppable feed plus boutique, replacing the magazine layout

**Date:** 2026-12-07 · **Status:** accepted (owner: "I don't like this Magazine look, what else can we do?", then "let's do a mix of Shoppable feed and Boutique store")

Supersedes the layout parts of ADR 0004. The pastel palette and logo from ADR 0005 stay.

## Decision

- **Feed:** looks appear in an Instagram-style 3-column grid (`FeedTile.astro`) on the home, collection, search and look pages, so it feels like the owner's Instagram. Each tile shows the look number and piece count.
- **Boutique:** a flat catalogue of every piece (`listPieces()`), shown as product cards (`ProductCard.astro`) on the home page, collection pages and `/shop`.
- **Shop filters** (`Boutique.astro`): occasion (the edits), budget bands, colour swatches, retailer, and sort by price. All pieces are prerendered; a small script filters and sorts from the URL and keeps the URL in sync, so filtered views can be shared. `collection` is still accepted as an alias of `occasion`.
- **Piece pictures:** there are no product photos yet, so each piece's picture is the look photo zoomed onto its hotspot (`cropStyle` in `src/lib/shop.ts`), labelled "Seen in N°xxxx". The crop never shows past the photo edge (unit-tested).
- **Data:** fixture items gained `colour` and demo prices (all fictional, behind the demo banner).
- **Style:** rounded image corners, pill buttons and chips, sans-serif UI with Bodoni headings at moderate sizes.

## Consequences

- When real product images exist, `ProductCard` should prefer them over the crop.
- Budget bands live in `BUDGETS` and colours in `COLOURS` (`src/lib/shop.ts`).
