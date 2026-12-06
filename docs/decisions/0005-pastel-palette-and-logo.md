# ADR 0005 — Pastel palette and a logo from the Instagram badge

**Date:** 2026-12-07 · **Status:** accepted (owner request: "it's too black and white, can you add some colors, make it more of a pastel colors so it's easy on eyes, also the OOTD GIRL is toooo big on the site, make it better, create a logo for the site take a look at the attached logo")

## Context

The ADR 0004 redesign used near-black ink on bone with a giant type masthead. The owner found it too stark and the masthead too large, and supplied the round badge used on Instagram: cream ground, burgundy ring, gold line, script "The" and "Girl" with a heart, bold burgundy "OOTD", a gold heart hanger, a blush brushstroke and an illustrated portrait.

## Decision

- **Logo:** a type lockup in `src/components/editorial/Logo.astro`, after the badge: Great Vibes script for "The" and "Girl", Bodoni Moda at weight 800 in burgundy for "OOTD", an inline SVG gold heart hanger, heart and swash, and a blush brushstroke. Inline variant in the header, stacked variant in the home masthead, reversed in the footer.
- **Badge:** the owner's own Instagram badge, cropped to a circle, sits beside the wordmark in the header and footer and is the touch icon. The portrait is used only as the owner supplied it; no likeness is generated. The favicon is a small burgundy "OG" roundel, because the badge is unreadable at 16px.
- **Palette:** cream paper, a pastel per edit (lilac, blush, butter, sage, peach, sky), soft rose hairlines instead of black, deep plum ink for text, burgundy ("berry") for buttons, accents and the footer, gold for decoration only.
- **Masthead:** the oversized type masthead is replaced by the stacked logo on a petal band at a moderate size.
- Magazine structure from ADR 0004 is kept.

## Consequences

- Every text colour is checked against every pastel in `docs/design-system.md` (all at least 4.5:1); axe passes on all tested pages.
- Adding an edit means giving it a tint in `src/lib/tints.ts` (otherwise it falls back to petal).
