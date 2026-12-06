# Design system

Editorial default from blueprint section 4. Tokens live in `src/styles/global.css` (`@theme`).

## Colour

| Token        | Hex     | Use                             | Contrast on paper |
| ------------ | ------- | ------------------------------- | ----------------- |
| `paper`      | #FAF7F2 | Page background                 | —                 |
| `paper-deep` | #F2ECE3 | Panels, image placeholders      | —                 |
| `ink`        | #24201F | Body text, primary buttons      | 15.1:1            |
| `ink-soft`   | #5A514D | Secondary text                  | 7.2:1             |
| `rose`       | #C99194 | Accent borders only, never text | 2.5:1             |
| `rose-deep`  | #8E4F55 | Accent text, hover              | 5.8:1             |
| `espresso`   | #49352F | Banners, hover, focus ring      | 10.7:1            |
| `champagne`  | #D8BE9B | Selection, eyebrow on espresso  | —                 |
| `line`       | #E4DCD1 | Dividers                        | —                 |

## Type

Headings use an editorial serif (Playfair Display), and UI text uses Inter. Until licensed WOFF2 subsets are self-hosted, the stack falls back to Georgia and the system sans. Eyebrow labels are 0.72rem, uppercase, with 0.18em tracking.

## Layout

- Mobile (360–430): sticky compact top bar, bottom nav, two-column look grid, full-width lead image, product list under the image.
- Desktop (1440): 12-column grid, sticky image on the left with the product panel on the right, and a five-column look grid on the home page.
- Touch targets are at least 44px. Focus ring is 3px espresso with a 3px offset.

## Hotspots

Positions are normalized (0–1) in the image's own coordinate space. The container holds the image's exact aspect ratio with `object-contain`, so percentages map 1:1 with no cropping transform. Every hotspot is a numbered button whose accessible name includes the item, and it moves focus to the matching list row. The list is always rendered, and "Hide markers" removes the dots.

## Motion

CSS only. Cards reveal with a 520ms fade and rise in staggered 60ms steps. This runs only under `prefers-reduced-motion: no-preference`, and content is visible without JS. Hover transitions run 160–500ms.

## Labels

- **Exact item** is filled ink, **Similar style** is outlined, and **Not yet verified** is dashed with no link.
- The **AI visual** badge appears on cards. On look pages it reads **AI styling visualisation**.
- Prices display only when permitted and fresh. Otherwise the text is "Check price on {retailer}".
