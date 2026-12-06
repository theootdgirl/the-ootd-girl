# ADR 0002 — Local runtime, stack versions and deviations

**Date:** 2026-12-07 · **Status:** accepted

## Windows Application Control blocks workerd

`node_modules/@cloudflare/workerd-windows-64/bin/workerd.exe` is blocked by an Application Control policy on the owner's PC ("An Application Control policy has blocked this file"). The Cloudflare adapter uses workerd for dev, preview and (by default) prerendering.

Decision:

- `astro.config.mjs` applies the Cloudflare adapter only for `npm run build` (or `ASTRO_ADAPTER=cloudflare`), with `prerenderEnvironment: 'node'`. Dev and e2e tests run in Node without the adapter.
- We do not change OS security policy. Worker-runtime testing moves to the staging Worker (Phase 8) or CI on Linux.
- Residual risk: Worker-only behaviour (bindings, `cloudflare:` APIs) is not exercised locally. Milestone 1 uses none.

## Versions (checked against the npm registry on 2026-12-07)

Astro 7.4.14 (the blueprint mentioned Astro 6, but 7 is the current major), @astrojs/cloudflare 14.4.10, React 19.3.1, Tailwind 4.3.5, Zod 4.6.7, Vitest 5.1.2, Playwright 1.65.2, Wrangler 4.171.0.

TypeScript is pinned to 6.0.3 because `@astrojs/check` 0.9.12 does not yet accept TypeScript 7.

## Other choices

- **Packages installed with `--ignore-scripts`.** Nothing in Milestone 1 needed a lifecycle script.
- **Playwright uses installed Microsoft Edge** (`channel: 'msedge'`) instead of downloading browser binaries. Firefox and WebKit runs are deferred to CI.
- **Fonts** use system fallbacks (Georgia, system sans) for now. Self-hosted, licensed Playfair Display and Inter WOFF2 files are a follow-up.
- **Fixture images** are SVG illustrations generated from fixture data (`/fixture-art/*.svg`) so hotspots line up by construction. Real assets will be raster images, re-encoded per blueprint section 8.
- **Adapter defaults overridden:** `imageService: 'passthrough'`, so there is no Cloudflare Images binding. The adapter still declares a SESSION KV binding by default, which needs review before the first deploy.
- **CSP** ships as `Content-Security-Policy-Report-Only` until it has been verified against hydrated islands.
