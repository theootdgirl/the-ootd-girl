# ADR 0009 — Inline affiliate notices hidden for now

**Date:** 2026-12-10 · **Status:** accepted (owner asked to remove the look-page/shop "Affiliate disclosure" box, the footer affiliate paragraph and the footer "Not affiliated with or endorsed by any retailer" line)

## Decision

The three notices are hidden behind `SHOW_AFFILIATE_NOTICES = false` in `src/lib/site.ts`, not deleted. The `/affiliate-disclosure` page and its footer link stay, as does the "AI-assisted image" caption on look photos.

This is acceptable today because the Myntra links carry no affiliate tag, so the site earns nothing from them.

## Consequences

- Before any affiliate-tagged link goes live, set the flag to `true` (or agree a shorter wording with the owner). ASCI guidelines in India and the Amazon/Myntra affiliate programmes expect a clear disclosure near the links.
