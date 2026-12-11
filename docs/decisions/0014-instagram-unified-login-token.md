# 0014: Instagram feed through the Meta app "OOTD Site"

Date: 2026-12-11. Status: accepted.

## Context

ADR 0007 planned a Behold.so feed because the owner had no Facebook account. The owner has since made a Meta developer login and the app "OOTD Site" (App ID 1167790945725426). New Meta apps no longer offer "API setup with Instagram login"; they offer "API setup with Unified login", which needs a business portfolio (created: "The OOTD Girl") and issues a system-user token (starts with `EAA`) that does not expire.

## Decision

- @the.ootd.girl is an Instagram Tester on the app; the token was generated in the dashboard and stored as the Actions secret `INSTAGRAM_TOKEN` straight from the owner's clipboard (it never appeared in chat or in a file).
- The Instagram user ID `17841473091097718` is the Actions variable `INSTAGRAM_USER_ID`.
- `scripts/instagram/fetch.mjs` reads `graph.facebook.com/v27.0/<id>/media` for `EAA` tokens, sending the token in the Authorization header. Instagram User tokens (`IGAA`) and Behold still work as before; Behold wins if `BEHOLD_FEED_URL` is set.
- The Pages workflow already runs daily at 08:00 IST, so new posts appear by the next morning, or at once after any push to main.

## Consequences

If the token is revoked (password change, app removed, tester role removed), the build logs a warning and the feed is hidden until a new token is saved. Regenerate it on the app's "API setup with Unified login" page.
