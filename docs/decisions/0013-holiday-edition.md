# 0013: Holiday edition, snow and sharing

Date: 2026-12-11. Status: accepted.

## Context

The owner asked for a holiday theme, a falling-snow effect and a share option, pushed live without a preview.

## Decision

- `HOLIDAY_THEME` in `src/lib/site.ts` puts `holiday` on `<html>`. `src/styles/holiday.css` then re-dyes the block-print tokens (pine text and buttons, holly-red accents, gold, snow-white ground, pine-frost hero), swaps the bel for a holly band, and adds a greeting ribbon with a Snow on/off switch.
- Snow (`src/components/seasonal/Snow.astro`): 36 build-time flakes (18 on phones), CSS transform animations only, so the GPU composites them and no script runs per frame. Fixed, `pointer-events: none`, `aria-hidden`. Hidden under `prefers-reduced-motion`; visitors can switch it off (kept in localStorage), which also satisfies WCAG 2.2.2 (pause moving content).
- Share (`src/components/social/Share.astro`) replaces the React `ShareButton`: a `<details>` menu with WhatsApp, Pinterest, Facebook, X, Email and Copy link built from the canonical URL, so it works without JS. On touch devices with a native share sheet the button opens that instead. Shown on each look page, next to today's look on the home page, and as "Share the site" in the home hero. No third-party scripts or trackers are loaded.

## Reverting

- Holiday look only: set `HOLIDAY_THEME = false` and push.
- Whole change: the block-print design before this is at branch `design-v2` (commit bd587fa). The earlier pastel design is still at `design-v1-2026-12-11` / `design-v1`.

## Amendment, 2026-12-11 evening

The owner asked for a red and green theme with Christmas trees and ornaments, lights and Santa Claus. The home hero is now a pine-green field with cream text, gold accent and red buttons, with a snowbank along its foot carrying three decorated trees (twinkling baubles, glowing star), gifts and an original waving cartoon Santa with a sack. A string of red, green, gold and blue fairy lights hangs under the header on every page. All drawings are inline SVG in `src/components/seasonal/`; animation is opacity and transform only and stops under reduced motion. Everything sits behind `HOLIDAY_THEME`.
