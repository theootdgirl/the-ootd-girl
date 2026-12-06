// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// The Cloudflare adapter runs dev/preview inside workerd. Windows Application
// Control blocks workerd.exe on the owner's PC (ADR 0002), so local dev and
// e2e run in Node by default. Set ASTRO_ADAPTER=cloudflare to build for Workers.
const useCloudflare = process.env.ASTRO_ADAPTER === 'cloudflare' || process.env.npm_lifecycle_event === 'build';

export default defineConfig({
  site: 'http://localhost:4321',
  output: 'server',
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
