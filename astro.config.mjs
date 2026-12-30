// @ts-check
import { defineConfig } from 'astro/config';
import pageHeaders from './scripts/page-headers.mjs';
import utm from './scripts/utm.mjs';

// Static output for Cloudflare Pages. Everything under public/ is copied to dist/
// unchanged, so the existing PDF, llms.txt and skill.md URLs keep working.
//
// The CSP in public/_headers forbids inline styles and scripts, so styles are
// always emitted as files and Vite never inlines small assets as data: URIs.
export default defineConfig({
  site: 'https://obol.org',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'file',
    inlineStylesheets: 'never',
  },
  devToolbar: { enabled: false },
  integrations: [utm(), pageHeaders()],
  vite: {
    build: { assetsInlineLimit: 0 },
  },
});
