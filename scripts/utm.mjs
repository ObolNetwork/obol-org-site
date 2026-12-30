// Astro integration: after the build, tag links to the docs and the contact form
// with UTM parameters, so those sites' analytics can tell which page sent a
// visitor. Other outbound links (Launchpad, GitHub, partners, socials) stay
// untagged. Only href attributes in built HTML change: the JSON-LD and the
// agent files (llms.txt, skill.md) keep clean URLs.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const utmHosts = ['docs.obol.org', 'tsyqz.share.hsforms.com'];

/** Adds utm_source, utm_medium and utm_content (the page) to a URL, before any #fragment. */
export function tag(href, page) {
  const url = new URL(href);
  if (!utmHosts.includes(url.hostname) || url.searchParams.has('utm_source')) return href;
  url.searchParams.set('utm_source', 'obol.org');
  url.searchParams.set('utm_medium', 'website');
  url.searchParams.set('utm_content', page);
  return url.href;
}

const attr = /href="(https:\/\/[^"]+)"/g;
const decode = (s) => s.replace(/&amp;/g, '&');
const encode = (s) => s.replace(/&/g, '&amp;');

export default function utm() {
  return {
    name: 'obol-utm',
    hooks: {
      'astro:build:done': ({ dir, pages }) => {
        for (const { pathname } of pages) {
          const base = pathname.replace(/\/+$/, '').replace(/\.html$/, '');
          const file = fileURLToPath(new URL(`${base || 'index'}.html`, dir));
          const page = base || 'home';
          const html = readFileSync(file, 'utf8');
          const out = html.replace(attr, (m, href) => `href="${encode(tag(decode(href), page))}"`);
          if (out !== html) writeFileSync(file, out);
        }
      },
    },
  };
}
