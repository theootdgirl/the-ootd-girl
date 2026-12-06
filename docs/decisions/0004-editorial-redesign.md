# ADR 0004 — Editorial redesign: magazine identity with real photography

**Date:** 2026-12-07 · **Status:** accepted (owner request: "I need something modern and stylish, built it again from scratch if needed", "it should not look like a typical claude or any AI build site, make it look unique", "just make it live, no need for my ok")

## Context

The milestone 1 look (rose-and-paper palette, rounded panels, illustrated SVG placeholders, card grids) read as generic and amateur to the owner. The blueprint's "editorial default" direction allows a stronger identity.

## Decision

- **Identity:** a printed fashion magazine, not a web app. A giant masthead, issue line and IST date; cover story split; cover lines; hairline rules instead of boxes and shadows; numbered credits.
- **Type:** Bodoni Moda (high-contrast Didone, display and italic) with Archivo (condensed width for kicker labels, normal width for body). Both are OFL and self-hosted through Fontsource, so no third-party font requests.
- **Colour:** bone paper, warm ink, stone meta text and one accent, sindoor red. Contrast is listed in `docs/design-system.md`.
- **Deliberately avoided:** centred hero over a gradient, rounded card grids, icon sets, drop shadows, pill buttons and component-library defaults.
- **Layout:** asymmetric 12-column archive with offset columns; sticky photo with numbered markers beside a "credits" list on look pages; large type-led navigation (edits as words, next look as a headline).
- **Photography:** demo looks use free Unsplash photos hotlinked from `images.unsplash.com`, as the Unsplash API guidelines ask, with a visible photographer credit. All linked pieces are marked "Similar style", because the photos show real garments we do not sell. The rights ledger is in `docs/media-rights.md`.
- **CSP:** `img-src` now allows `https://images.unsplash.com`.

## Consequences

- Real photography must replace the Unsplash images before launch (see `docs/media-rights.md`).
- The demo depends on the Unsplash CDN for images.
- Motion stays CSS-only and respects `prefers-reduced-motion`.
