# ADR 0018 — New Instagram account, no automation access

Status: accepted, 2026-12-24. Supersedes the syncing in ADRs 0007 and 0014.

## Context

The owner could not recover @the.ootd.girl and opened @theootdgirl_ with the
same posts. No automation gets access to the new account. The publish workflow
used to read Instagram on every build and every 4 hours.

## Decision

- The site links to https://www.instagram.com/theootdgirl_/ everywhere.
- Reposted posts have new addresses we don't know. Links to a single post go to
  the profile until its new address is added to `POST_URLS` in `src/lib/social.ts`.
  The old shortcodes stay in the catalog only as internal keys.
- The publish workflow has no schedule and never contacts Instagram. It builds
  from the posts saved in `snapshot/instagram/` (`scripts/instagram/use-snapshot.mjs`).

## Consequences

New posts reach the site only when they are added to the snapshot by hand.

## Update, 2026-12-29

The owner asked for two new posts to be added from their public pages, viewed
without logging in. This was a one-off by hand; the publish workflow still never
contacts Instagram. Posts from the new account link directly to their address.

The owner's photos are published exactly as posted: no retouching, covering,
upscaling or cropping. The full image comes from the post's public embed page
(`/p/<shortcode>/embed/`); the post page itself only offers a square preview.
