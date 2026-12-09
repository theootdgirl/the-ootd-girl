# Design system

Shoppable feed and boutique layout (ADR 0006) in the pastel palette with the logo from the Instagram badge (ADR 0005). Tokens live in `src/styles/global.css` (`@theme`).

## Colour

| Token      | Hex     | Use                                      |
| ---------- | ------- | ---------------------------------------- |
| `cream`    | #FBF6F0 | Page background, text on berry           |
| `petal`    | #F5E7E3 | Masthead band, active rows, placeholders |
| `blush`    | #F3D9D7 | Petite edit, panels                      |
| `lilac`    | #E8E0F1 | Workwear edit                            |
| `butter`   | #F7EDD0 | Occasion edit                            |
| `sage`     | #DFE8DA | Weekend edit                             |
| `peach`    | #F8E1D2 | Ethnic edit                              |
| `sky`      | #DCEAF1 | Beach edit                               |
| `ink`      | #2D1B22 | Text (deep plum, softer than black)      |
| `ink-soft` | #5A4650 | Body copy, deks                          |
| `stone`    | #6B5961 | Kicker and meta text                     |
| `berry`    | #8C1D3B | Buttons, accents, footer, "OOTD" in logo |
| `gold`     | #B68B3F | Logo hanger and swash only, never text   |
| `line`     | #D6B9B6 | Structural hairlines                     |
| `rule`     | #ECDCD8 | Faint row dividers                       |

Contrast (lowest across all pastel backgrounds): ink 12.2:1, ink-soft 6.5:1, stone 4.9:1, berry 6.7:1. Cream on berry is 8.3:1; footer labels use cream at 80% opacity. Each edit's tint is set in `src/lib/tints.ts`.

## Logo

`Logo.astro`: Great Vibes script "The" and "Girl" with a heart, Fraunces 800 "OOTD" in berry. The stacked variant adds the gold heart hanger, swash and blush brushstroke. The header pairs the inline wordmark with the owner's round badge; the footer uses the reversed stacked lockup.

## Type

- **Display:** Fraunces Variable at weight 500 (optical sizes, with italic). Replaced Bodoni Moda on 2026-12-10 because its hairline strokes were hard to read. Headlines are large; the italic carries emphasis ("The _archive_", "The _credits_").
- **Script (logo only):** Great Vibes.
- **UI and body:** Archivo Variable. The `.kicker` class uses its condensed width (72%), uppercase and wide tracking for labels, meta lines and navigation.
- Both are self-hosted (Fontsource, OFL).

## Rules of the look

- Hairline rules and whitespace instead of boxes, cards, shadows or rounded corners.
- Numbers are a motif: issue N°, italic 01/02 numerals for pieces and tabs, sindoor step numerals.
- One accent colour, used sparingly.
- Buttons are flat ink bars (`.cta`) that turn sindoor on hover, with an arrow that slides.
- Links use `.ink-link`: an underline that draws in.

## Layout

- **Mobile (360–430):** compact header with centred wordmark, ink demo strip, bottom tab bar with numerals, full-bleed photos, archive alternating full-width and paired images.
- **Desktop (1440):** 12-column grid up to 1600px. Home has a masthead, a 7/5 cover split, edits as giant words and an offset asymmetric archive. Look pages pin the photo on the left beside the credits list.
- Touch targets are at least 44px.

## Hotspots

Positions are normalized (0–1) on the 4:5 centre crop the CDN serves, so percentages map directly. Each marker is a numbered button whose accessible name includes the item; it moves focus to the matching credits row. "Hide markers" removes them, and the list is always present.

## Motion

CSS only, under `prefers-reduced-motion: no-preference`: headline rise in staggered steps, a clip-path unveil on photos and a slow zoom on hover. Content is visible without JS.

## Labels

- **Exact item** in sindoor, **Similar style** in ink, **Not yet verified** in stone with no link.
- Look pages show the affiliate disclosure note; AI visualisations add their own line.
- Prices show only when permitted and fresh. Otherwise the text is "Check price on {retailer}".
