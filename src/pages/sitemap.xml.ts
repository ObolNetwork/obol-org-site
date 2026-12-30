// sitemap.xml for every HTML page, built from the page files themselves.
import type { APIRoute } from 'astro';

const pages = import.meta.glob('./**/*.astro', { eager: false });

export const GET: APIRoute = ({ site }) => {
  const paths = Object.keys(pages)
    .map((f) => f.replace(/^\.\//, '/').replace(/\.astro$/, '').replace(/\/index$/, '/').replace(/^\/index$/, '/'))
    .filter((p) => p !== '/404')
    .sort();
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
