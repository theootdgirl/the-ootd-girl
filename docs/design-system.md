# Design system

Magazine identity, decided in ADR 0004. Tokens live in `src/styles/global.css` (`@theme`).

## Colour

| Token       | Hex     | Use                                   | On bone | On bone-deep |
| ----------- | ------- | ------------------------------------- | ------- | ------------ |
| `bone`      | #F3EEE6 | Page background, text on ink          | —       | —            |
| `bone-deep` | #E9E2D6 | Active rows, image placeholders       | —       | —            |
| `ink`       | #141110 | Text, rules, buttons, footer          | 16.3:1  | 14.6:1       |
| `ink-soft`  | #4F4943 | Body copy, deks                       | 7.7:1   | 6.9:1        |
| `stone`     | #6A625A | Kicker and meta text                  | 5.2:1   | 4.7:1        |
| `sindoor`   | #B8321F | The one accent: numerals, tags, hover | 5.2:1   | 4.6:1        |
| `rule`      | #CFC6B8 | Hairlines between rows (never text)   | 1.5:1   | —            |

Bone on ink is 16.3:1 and bone on sindoor is 5.2:1.

## Type

- **Display:** Bodoni Moda Variable (optical sizes, with italic). Headlines are very large and tight; the italic carries emphasis ("The _archive_", "The _credits_").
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
