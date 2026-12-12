# ADR 0007 — Instagram feed pulled at build time

**Date:** 2026-12-10 · **Status:** accepted (owner: "connect to it" for https://www.instagram.com/the.ootd.girl/, then "Yes, let's do that" to showing real posts automatically)

## Decision

- Use Meta's official **Instagram API with Instagram Login** (the old Basic Display API is gone). It needs the account to be Professional (Creator or Business) and a long-lived Instagram User token from a Meta app.
- The token is a **GitHub Actions secret** (`INSTAGRAM_TOKEN`). It is only used in CI by `scripts/instagram/fetch.mjs`; it never reaches the browser, the repo or the logs.
- The script runs before each Pages build and **once a day** (cron `30 2 * * *`, 08:00 IST). It refreshes the token (each refresh extends it by 60 days), fetches all posts (paged, newest first; changed from the latest 9 on 2026-12-12 so the site matches Instagram), and **downloads the images** into the build, so the site serves its own copies and Instagram's expiring CDN links are never shown. No third-party widget or script.
- Image URLs must come from `*.cdninstagram.com` or `*.fbcdn.net`, permalinks from `https://www.instagram.com/`; captions are cut to 400 characters and rendered as text.
- A caption that mentions a look code (`OOTD-0001`) links the post to that look ("Shop OOTD-0001").
- Without a token, or on any API error, the build continues and the feed is simply hidden (a GitHub warning is logged).

## Consequences

- Robin must keep the account Professional and the Meta app active. If the daily refresh stops for 60 days, the token expires and a new one must be generated and saved as the secret.
- Setup steps for the owner are in `docs/instagram-setup.md`.

## Addendum 2026-12-10: Behold as the default source

The owner has no Facebook account, and Meta's developer site requires one. The fetch script now prefers a **Behold.so JSON feed** (`BEHOLD_FEED_URL`, a GitHub repository variable): Behold connects with Instagram login only (Creator or Business account) and serves a read-only JSON feed with no token in it. The free plan returns up to 6 posts, refreshed daily; the site reads it once per build, so it stays far under the free view limit. Images come from `behold.pictures` and are still copied into the build. Behold is a third-party processor of the owner's public Instagram posts only; no visitor data goes to it. The Meta token path remains as a fallback.
