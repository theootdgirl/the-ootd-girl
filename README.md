# The OOTD Girl

Mobile-first fashion editorial site for India: every Instagram look gets a page where visitors tap a garment and go straight to the retailer through an approved affiliate link.

**Status:** Milestone 1, a local demo with fictional fixture data. Not deployed. See [docs/implementation-status.md](docs/implementation-status.md).

## Stack

Astro 7 (TypeScript strict) · React 19 islands · Tailwind CSS 4 · Cloudflare Workers adapter · Vitest · Playwright + axe. Supabase arrives in Phase 3. Exact versions are pinned in `package.json` and listed in [docs/dependency-register.md](docs/dependency-register.md).

## Local setup (Windows)

Prerequisite: Node.js 22.23+ LTS (installed: 26.14.0).

```powershell
cd D:\OOTD
npm.cmd ci
npm.cmd run dev        # http://localhost:4321
```

| Script              | What it does                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| `npm run dev`       | Dev server                                                                                                     |
| `npm run build`     | Production build into `dist/`                                                                                  |
| `npm run preview`   | Serve the build in workerd (blocked on this PC, see ADR 0002)                                                  |
| `npm run typecheck` | `astro check` (TypeScript + Astro)                                                                             |
| `npm run test:unit` | Vitest unit tests                                                                                              |
| `npm run test:e2e`  | Playwright end-to-end, accessibility and overflow tests against the dev server, using installed Microsoft Edge |

`.npmrc` keeps the npm cache in `.cache/npm` and saves exact versions.

## Project rules

Read [AGENTS.md](AGENTS.md) and the specification in [docs/MASTER_BLUEPRINT.md](docs/MASTER_BLUEPRINT.md) before changing code. Decisions are logged in [docs/decisions/](docs/decisions/).

## Demo data

`src/data/fixtures.ts` holds fictional looks. Every link points at `fixture.example`, which the live URL validator rejects, and every page shows a "Demo catalogue" banner and is `noindex` while fixtures are in use.
