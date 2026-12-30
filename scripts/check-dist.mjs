// Post-build checks. Fails the build if:
//  - any page needs something the CSP forbids (inline script/style, style or
//    on* attributes, third-party scripts, styles or images);
//  - any file that obol.org served before the rebuild is missing or changed
//    (scripts/asset-manifest.json, taken from obol-org-site main);
//  - the security headers are missing;
//  - a page links the phishing Discord vanity URL.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(new URL('./asset-manifest.json', import.meta.url), 'utf8'));
const errors = [];

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const files = walk(dist);
const html = files.filter((f) => f.endsWith('.html'));

const sitemapLocs = new Set([...(existsSync(join(dist, 'sitemap.xml')) ? readFileSync(join(dist, 'sitemap.xml'), 'utf8') : '').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
for (const file of html) {
  const rel = relative(dist, file);
  const s = readFileSync(file, 'utf8');
  const fail = (msg) => errors.push(`${rel}: ${msg}`);
  for (const m of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1];
    // JSON-LD is a data block: browsers never run it, so script-src and Trusted Types don't apply.
    if (/type=["']application\/ld\+json["']/i.test(attrs)) {
      if (/\bsrc=/i.test(attrs)) fail('JSON-LD with src (crawlers ignore it)');
      try { JSON.parse(m[2]); } catch { fail('JSON-LD does not parse'); }
      continue;
    }
    if (!/\bsrc=/i.test(attrs) || m[2].trim()) fail(`inline <script>: ${m[0].slice(0, 80)}`);
    const src = attrs.match(/\bsrc=["']([^"']+)/i)?.[1] ?? '';
    if (/^(https?:)?\/\//i.test(src)) fail(`third-party script: ${src}`);
  }
  if (/<style\b/i.test(s)) fail('inline <style>');
  for (const m of s.matchAll(/<[a-z][^>]*\sstyle\s*=/gi)) fail(`style attribute: ${m[0].slice(0, 80)}`);
  for (const m of s.matchAll(/<[a-z][^>]*\son[a-z]+\s*=/gi)) fail(`inline event handler: ${m[0].slice(0, 80)}`);
  for (const m of s.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi)) {
    const href = m[0].match(/href=["']([^"']+)/i)?.[1] ?? '';
    if (/^(https?:)?\/\//i.test(href)) fail(`third-party stylesheet: ${href}`);
  }
  for (const m of s.matchAll(/<img\b[^>]*src=["']([^"']+)/gi)) {
    if (/^(https?:)?\/\//i.test(m[1]) || m[1].startsWith('data:')) fail(`image not from 'self': ${m[1].slice(0, 80)}`);
  }
  if (/discord\.gg\//i.test(s)) fail('links discord.gg (phishing vanity URL); use https://discord.obol.org');
  if (!/<title>[^<]+<\/title>/.test(s)) fail('missing <title>');
  const canon = s.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (rel === '404.html') { if (canon || !/<meta name="robots" content="noindex"/.test(s)) fail('404 must be noindex without a canonical'); }
  else if (!canon) fail('missing canonical');
  else if (!sitemapLocs.has(canon)) fail(`canonical ${canon} is not in sitemap.xml`);
  const og = s.match(/<meta property="og:image" content="https:\/\/obol\.org\/([^"]+)"/)?.[1];
  if (!og) fail('missing og:image on obol.org');
  else if (!existsSync(join(dist, og))) fail(`og:image ${og} is not in dist`);
}

// llms.txt, llms-full.txt and skill.md are edited often on main: check they exist, not their bytes.
const existenceOnly = new Set(['llms.txt', 'llms-full.txt', 'skill.md']);
for (const [path, sha] of Object.entries(manifest)) {
  const p = join(dist, path);
  if (!existsSync(p)) { errors.push(`asset missing from dist: /${path}`); continue; }
  if (existenceOnly.has(path)) continue;
  const got = createHash('sha256').update(readFileSync(p)).digest('hex');
  if (got !== sha) errors.push(`asset changed: /${path}`);
}

// Headers: strict set on every HTML page, never on legacy assets.
const headers = existsSync(join(dist, '_headers')) ? readFileSync(join(dist, '_headers'), 'utf8') : '';
const rules = new Map();
let cur;
for (const line of headers.split('\n')) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  if (!/^\s/.test(line)) { cur = line.trim(); rules.set(cur, rules.get(cur) ?? []); continue; }
  rules.get(cur).push(line.trim().split(':')[0]);
}
const pagePaths = html.map((f) => '/' + relative(dist, f).replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, ''));
for (const p of pagePaths) {
  const got = rules.get(p === '/' ? '/' : p) ?? [];
  for (const h of ['Content-Security-Policy', 'X-Frame-Options', 'Permissions-Policy', 'Cross-Origin-Opener-Policy']) {
    if (!got.includes(h)) errors.push(`_headers: ${p} missing ${h}`);
  }
}
if (!(rules.get('/*') ?? []).includes('X-Content-Type-Options')) errors.push('_headers: /* missing X-Content-Type-Options');
if ((rules.get('/*') ?? []).some((h) => ['Content-Security-Policy', 'X-Frame-Options', 'Cross-Origin-Resource-Policy'].includes(h))) {
  errors.push('_headers: strict headers on /* would also hit legacy PDFs and logos');
}
if (headers.includes("'unsafe-inline'") || headers.includes("'unsafe-eval'")) errors.push('_headers: CSP allows unsafe-inline/eval');

// Internal links: every root-relative href/src must resolve to a built file or a redirect.
const redirectsFile = join(dist, '_redirects');
if (!existsSync(redirectsFile)) errors.push('_redirects missing');
const redirectSources = new Set(
  (existsSync(redirectsFile) ? readFileSync(redirectsFile, 'utf8') : '').split('\n')
    .map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/)[0]),
);
const resolves = (path) => {
  const p = decodeURIComponent(path.split(/[?#]/)[0]).replace(/\/$/, '') || '/';
  if (redirectSources.has(p)) return true;
  const f = join(dist, p);
  return (existsSync(f) && statSync(f).isFile()) || existsSync(join(f, 'index.html')) || existsSync(`${f}.html`);
};
const broken = new Map();
for (const file of html) {
  const s = readFileSync(file, 'utf8');
  for (const m of s.matchAll(/\s(?:href|src)=["'](\/[^"'/][^"']*|\/)["']/g)) {
    if (!resolves(m[1])) broken.set(m[1], relative(dist, file));
  }
}
for (const [link, from] of broken) errors.push(`broken internal link ${link} (e.g. in ${from})`);

// Anything at the repo root that isn't source would silently stop being served:
// legacy files must live in public/.
const repo = new URL('../', import.meta.url).pathname;
const legacyType = /\.(pdf|png|jpe?g|svg|zip|txt|md|gif|webp)$/i;
const rootDocs = new Set(['README.md', 'LICENSE.md', 'CONTRIBUTING.md']);
for (const f of readdirSync(repo)) {
  if (legacyType.test(f) && !rootDocs.has(f)) errors.push(`stray file at repo root (move it into public/?): ${f}`);
  if (['assets', 'backgrounds', 'techne', 'reports'].includes(f)) errors.push(`stray folder at repo root (move it into public/?): ${f}`);
}

if (errors.length) {
  console.error(`check-dist: ${errors.length} problem(s)\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`check-dist: ok (${html.length} pages, ${Object.keys(manifest).length} legacy assets byte-identical)`);
