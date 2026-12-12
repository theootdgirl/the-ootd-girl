# 0015: Every Instagram post is a look

Date: 2026-12-12. Status: accepted.

## Context

Looks were hand-made in `src/data/fixtures.ts`, so a new Instagram post only showed up in the small Instagram strip until someone added it by hand. The owner wants every post in the Looks section, newest first, whether or not it has shop links.

## Decision

- `src/lib/catalog.ts` merges the hand-made looks with the synced posts (`src/data/instagram.generated.json`). A post that already has a hand-made look (same shortcode) uses the hand-made one.
- Each other post becomes a look numbered after the hand-made ones in posting order (OOTD-0009, 0010, ...). Title, standfirst, text and occasions come from the caption (`src/lib/instagram-looks.ts`).
- Pieces come from the caption's shop lines (`Label ~ @brand https://www.myntra.com/.../<id>/buy`, plus Nykaa Fashion, Littlebox and Amazon hosts). Name and brand are read from the Myntra URL. Prices come from `prices.json` and photos from a hand-made look with the same product, when there is one. Otherwise the piece shows name, brand and shop link only.
- Synced pieces have no numbered dots on the photo (`hotspot: null`).

## Consequences

Codes of synced looks shift if an older post is deleted from Instagram. A hand-made entry can still be added later for any post to fix its text, photos or dots.
