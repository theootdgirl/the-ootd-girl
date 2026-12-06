# Implementation status

Last updated 2026-12-07.

| Phase                  | Status          | Evidence / notes                                                                                                                                                                                                                                                                                                                                              |
| ---------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 — discovery          | done (partial)  | Machine check: D: 816 GB free; git 2.55; gh 2.103 (project account theootdgirl); Node 26.14.0 LTS installed via winget with owner approval; Docker missing. AGENTS.md, ADRs 0001–0002, dependency register. **Pending:** threat model.                                                                                                                        |
| 1 — brand and scaffold | done            | Astro 7 + React + Tailwind + Cloudflare adapter; design system in `docs/design-system.md`; screenshots in `docs/evidence/screenshots/`. Redesigned to a magazine identity (ADR 0004), then a pastel palette and logo from the Instagram badge (ADR 0005): self-hosted Bodoni Moda + Archivo, Unsplash demo photography with credits (`docs/media-rights.md`). |
| 2 — public catalog     | done (fixtures) | Home, `/looks/[slug]` with hotspots + product list, `/collections/[slug]`, `/shop`, `/search`, `/saved` (localStorage), about/disclosure/privacy/terms/contact, 404.                                                                                                                                                                                          |
| 3 — database/security  | not started     | Needs a Supabase project or Docker (owner).                                                                                                                                                                                                                                                                                                                   |
| 4 — owner studio       | not started     |                                                                                                                                                                                                                                                                                                                                                               |
| 5 — affiliate MVP      | partly          | URL validator with exact-host allowlists and fixture-domain isolation. Programs not joined.                                                                                                                                                                                                                                                                   |
| 6 — content operations | not started     |                                                                                                                                                                                                                                                                                                                                                               |
| 7 — analytics          | not started     |                                                                                                                                                                                                                                                                                                                                                               |
| 8 — staging/DevSecOps  | not started     | Headers middleware + report-only CSP in place.                                                                                                                                                                                                                                                                                                                |
| 9 — launch             | not started     | Owner-approved only.                                                                                                                                                                                                                                                                                                                                          |
| 10 — growth            | not started     |                                                                                                                                                                                                                                                                                                                                                               |

## Test evidence (2026-12-07, local Windows 11)

| Check                | Command                               | Result                                                                  |
| -------------------- | ------------------------------------- | ----------------------------------------------------------------------- |
| Unit                 | `npm run test:unit`                   | 36/36 passed                                                            |
| Types                | `npm run typecheck`                   | 0 errors, 0 warnings, 44 files                                          |
| Workers build        | `npm run build`                       | success; 26 prerendered routes, `/search` and `/shop` server-rendered   |
| E2E + axe + overflow | `npm run test:e2e`                    | 40/40 passed (Pixel 7 emulation + 1440×900, Microsoft Edge)             |
| Screenshots          | `node scripts/checks/screenshots.mjs` | 20 images: home, look, collection, search, saved at 360, 390, 768, 1440 |

## Demo preview

Public demo (fixtures only) on GitHub Pages: https://theootdgirl.github.io/the-ootd-girl/. Deployed by `.github/workflows/pages.yml` on push to `main`. Verified live on 2026-12-07: search filter, hotspot-to-list focus, images and fixture links all work. Repo made public at the owner's request (ADR 0003).

## Known gaps / blocked

- workerd is blocked by Windows Application Control, so `astro preview` and `wrangler dev` cannot run locally (ADR 0002).
- Firefox/WebKit and real Instagram in-app browser testing are not done.
- Demo photos are Unsplash images hotlinked from images.unsplash.com; replace with original photography before launch (`docs/media-rights.md`).
- Lighthouse, security scanners and CI workflows are not set up yet (Phase 8).
