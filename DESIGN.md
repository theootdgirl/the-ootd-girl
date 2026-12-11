---
name: The OOTD Girl, block-print edition
updated: 2026-12-11
replaces: pastel cream edition (git tag design-v1-2026-12-11)
---

# Design

The site is a length of hand block-printed mulmul from a Jaipur printing table. Every look is a swatch of cloth, every state is an ink stamp, and prices hang on kraft swing tags. Tokens live in `src/styles/global.css` (`@theme`).

## Colour (full palette, dyed cloth)

| Token         | Hex               | Role                                                          |
| ------------- | ----------------- | ------------------------------------------------------------- |
| cloth         | #fbf3f1           | Page ground: plain, lightly blushed (no pattern, owner asked) |
| mulmul        | #fffbfa           | Pale panels: header, swatches, forms, cards                   |
| gulabi        | #f1d0d5           | Deeper pink field, image placeholders                         |
| pista         | #dcead2           | Dye field (weekend, Instagram band)                           |
| haldi         | #f6e7b4           | Dye field (occasion), text selection, footer labels           |
| aasmani       | #dbe3f4           | Dye field (workwear)                                          |
| kora          | #ecd5b3           | Kraft swing tags (prices, budgets)                            |
| ink           | #22274d           | Syahi-indigo text, footer ground                              |
| ink-soft      | #454a6c           | Secondary text                                                |
| stone         | #575a7a           | Muted text, still 5:1 on cloth                                |
| neel          | #2d3a8c           | Filled buttons and links                                      |
| madder        | #a12c48           | Stamps, number markers, price drops, focus ring               |
| thread / seam | #e7c6cb / #cfa2ab | Dividers / input and chip borders                             |

Text pairs checked by axe in the end-to-end tests (AA). Mulmul on neel and on ink, ink on every dye field and on kora.

## Type

- Eczar (variable, Indian display serif, weight 600) for h1 and h2. Chosen because it is a sturdy, readable display face from an Indian foundry; the owner rejected thin high-contrast serifs.
- Mukta (400 to 700, Ek Type, Mumbai) for text, labels and h3. Base 17px, line-height 1.55.
- Great Vibes only for "The" and "Girl" in the wordmark, echoing the Instagram badge.

## Material and components

- `.bel`: border block band (vine and leaves between two printed lines), 24px, divides header, sections and footer.
- `.swatch-cloth`: mulmul panel with pinked (zigzag) top and bottom edges. Holds every look photo.
- `.stamp`: double-ruled ink impression, slightly tilted. Used for look codes (N°0004), Price dropped (madder), Out of stock (ink) and round number markers on photos. State is a mark, not a hue.
- `.tag`: kora swing tag with a punched hole, for prices; budget links are larger tags on a thread.
- `.cta` (neel, 6px corners), `.cta-soft` (outlined), `.chip`, `.field`, `.link`.
- Corners: 3px on photos, 6px on controls, 4px on tags. No pills, no soft shadows.

## Layout

- One 24px block unit; container 1296px, gutters 16px mobile and 24px desktop.
- Looks and pieces are always 2 per row on mobile, 4 on desktop.
- Home first viewport: headline and look-code search, the newest post on a swatch with number stamps, and its pieces as a swipe row with prices and "View on Myntra".

## Motion

One moment: stamps press onto the cloth (scale 1.5 to 1 with a short blur, staggered) when a look appears. CSS only, skipped under reduced motion. Otherwise only colour transitions and the hover photo swap on product cards.

## Holiday edition (seasonal)

While `HOLIDAY_THEME` is on, `src/styles/holiday.css` re-dyes these tokens in pine (#1c3529 text, #1f5a3d buttons), holly red (#a8213a), gold and snow (#f8f5ef ground), swaps the bel for a holly band, and adds a greeting ribbon and falling snow with an on/off switch (ADR 0013).

## Reverting

The block-print design before the holiday edition is at tag `design-v2-blockprint-2026-12-11` and branch `design-v2`. The pastel design before that is at tag `design-v1-2026-12-11` and branch `design-v1`.
