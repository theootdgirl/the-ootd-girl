# ADR 0011 — Daily price and stock check

**Date:** 2026-12-10 · **Status:** accepted (owner: "Daily automatic price and stock checks, with a 'price dropped' tag", without the owner's PC switched on)

## Decision

- The Pages workflow (daily at 08:00 IST, and on every push) runs `scripts/prices/check.mjs` on GitHub's servers. It reads each Myntra product page once, one at a time with a 2.5 s pause, and takes the selling price, MRP and stock flag from the page's own data.
- Results go to `src/data/prices.json`, which the workflow commits back to `main` ("Daily price and stock check") so the next run can compare. A lower price than the last check sets `droppedFrom`; a higher price clears it.
- The site trusts a check for 3 days and shows "Price dropped" with the old price struck through for 7 days after a drop. "Out of stock" shows when no size is available. Without a fresh check it falls back to the price seen when the look was added, then to "Check price on Myntra".
- A blocked or failed page keeps its old data and never fails the deploy; the run logs a warning.

## Consequences

- If Myntra starts blocking requests from GitHub's servers, prices go stale and quietly switch to "Check price on Myntra". The fallback is the Myntra affiliate feed once the programme is joined.
- The repo gets one small bot commit a day when prices change.

## Amendment 2026-12-10: run from the owner's PC

Myntra returned no product data to GitHub's servers on the first run (all 14 pages), so the check moved off GitHub at the owner's request ("let's do the price check thru my pc", nightly at 2:30 AM). A Windows scheduled task, `OOTD nightly price check`, runs `scripts/prices/nightly.ps1` at 02:30 IST, or as soon as the PC is next on if it was off. The script works in a separate worktree (`local-private/prices-worktree`), runs the check at idle priority, commits only `src/data/prices.json` and pushes to `main`, which deploys the site. The GitHub workflow no longer runs the check. Log: `local-private/prices-nightly.log`. Long-term fix: an affiliate network product feed.
