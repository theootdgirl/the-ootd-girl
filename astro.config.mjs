// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Build targets:
// - DEPLOY_TARGET=github-pages: fully static demo for GitHub Pages (ADR 0003).
// - `npm run build` / ASTRO_ADAPTER=cloudflare: Cloudflare Workers (the planned production host).
// - otherwise (dev, e2e): Node, because Windows Application Control blocks workerd locally (ADR 0002).
const pages = process.env.DEPLOY_TARGET === 'github-pages';
const useCloudflare = !pages && (process.env.ASTRO_ADAPTER === 'cloudflare' || process.env.npm_lifecycle_event === 'build');

export default defineConfig({
  site: pages ? 'https://theootdgirl.github.io' : 'http://localhost:4321',
  ...(pages ? { base: '/the-ootd-girl' } : {}),
  output: pages ? 'static' : 'server',
  ...(useCloudflare
    ? {
        adapter: cloudflare({
          imageService: 'passthrough',
          prerenderEnvironment: 'node',
        }),
      }
    : {}),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
  security: {
    checkOrigin: true,
  },
  devToolbar: { enabled: false },
});
