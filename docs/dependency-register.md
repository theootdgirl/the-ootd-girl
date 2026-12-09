# Dependency register

All versions exact-pinned in `package.json`; lockfile committed. Installed 2026-12-07 with `npm install --ignore-scripts`. Licenses are taken from each package's npm metadata; re-verify on upgrade.

| Package                         | Version       | License           | Purpose               | Risk / notes                                                 |
| ------------------------------- | ------------- | ----------------- | --------------------- | ------------------------------------------------------------ |
| astro                           | 7.4.14        | MIT               | Framework, SSR/SSG    | Core                                                         |
| @astrojs/cloudflare             | 14.4.10       | MIT               | Workers adapter       | Pulls workerd/miniflare; workerd blocked locally (ADR 0002)  |
| @fontsource-variable/fraunces   | 5.3.1         | OFL-1.1           | Display typeface      | Self-hosted font files; replaced Bodoni Moda for readability |
| @fontsource-variable/archivo    | 5.3.1         | OFL-1.1           | UI and body typeface  | Self-hosted font files (ADR 0004)                            |
| @fontsource/great-vibes         | 5.3.1         | OFL-1.1           | Logo script typeface  | Self-hosted font files (ADR 0005)                            |
| @astrojs/react                  | 7.1.9         | MIT               | React islands         |                                                              |
| react, react-dom                | 19.3.1        | MIT               | Interactive islands   |                                                              |
| tailwindcss, @tailwindcss/vite  | 4.3.5         | MIT               | Styling               |                                                              |
| zod                             | 4.6.7         | MIT               | Validation (Phase 3+) | Not yet imported                                             |
| typescript                      | 6.0.3         | Apache-2.0        | Types                 | TS 7 blocked by @astrojs/check                               |
| @astrojs/check                  | 0.9.12        | MIT               | `astro check`         | Dev only                                                     |
| vitest                          | 5.1.2         | MIT               | Unit tests            | Dev only                                                     |
| @playwright/test                | 1.65.2        | Apache-2.0        | E2E tests             | Uses system Edge                                             |
| @axe-core/playwright            | 4.14.1        | MPL-2.0           | Accessibility tests   | Dev only                                                     |
| prettier, prettier-plugin-astro | 3.10.2, 1.1.2 | MIT               | Formatting            | Dev only                                                     |
| wrangler                        | 4.171.0       | MIT OR Apache-2.0 | Cloudflare CLI        | Dev only; no deploy without approval                         |

Not installed (deferred per blueprint or until needed): GSAP, Motion, Three.js, Lenis, Lottie, shadcn/ui, Supabase, Sharp, Lighthouse CI, security scanners.
