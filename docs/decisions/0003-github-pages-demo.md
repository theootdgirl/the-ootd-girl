# ADR 0003 — Public demo preview on GitHub Pages

**Date:** 2026-12-07 · **Status:** accepted (owner request: "make this site live on github", "make it public for now")

## Context

The owner wants a shareable link now. The blueprint plans for Cloudflare Workers and rules out GitHub Pages for the commercial site, because Pages restricts commercial use. A free account can only serve Pages from a public repo.

## Decision

- The repo `theootdgirl/the-ootd-girl` is made **public for now**, at the owner's direction.
- `.github/workflows/pages.yml` builds a fully static version (`DEPLOY_TARGET=github-pages`, base `/the-ootd-girl`) and deploys it to https://theootdgirl.github.io/the-ootd-girl/ on every push to `main`.
- Search and shop are prerendered. All looks are rendered, and a small script filters them by the URL query, so both the Pages and Workers builds behave the same.
- Internal links go through `u()` in `src/lib/paths.ts` so the base path is applied.
- The preview serves **fixture data only**. The demo banner and `noindex` stay.

## Limits

- GitHub Pages cannot set custom headers. The middleware headers and report-only CSP apply only on Workers.
- This preview is not the production launch. Real affiliate links, the admin area and the database must not go to Pages.
- Before real secrets, revenue data or private docs land in the repo, decide whether to make it private again (Pages would then need a paid plan or a move to Cloudflare).
