// Local preview of dist/ with the headers from dist/_headers applied, so the
// CSP can be tested in a real browser. Usage: node scripts/serve-dist.mjs [port]
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';

const root = new URL('../dist/', import.meta.url).pathname;
const port = Number(process.argv[2] ?? 4321);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.zip': 'application/zip', '.json': 'application/json' };

// Minimal _headers parser: path patterns with a trailing * splat.
const rules = [];
let cur;
for (const line of readFileSync(join(root, '_headers'), 'utf8').split('\n')) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  if (!/^\s/.test(line)) { cur = { pat: line.trim(), h: [] }; rules.push(cur); continue; }
  const i = line.indexOf(':');
  cur.h.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]);
}
const match = (pat, p) => (pat.endsWith('*') ? p.startsWith(pat.slice(0, -1)) : p === pat);

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  let f = join(root, p);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  else if (!existsSync(f) && existsSync(`${f}.html`)) f = `${f}.html`;
  const ok = existsSync(f);
  if (!ok) f = join(root, '404.html');
  for (const r of rules) if (match(r.pat, url.pathname)) for (const [k, v] of r.h) res.setHeader(k, v);
  res.setHeader('Content-Type', types[extname(f)] ?? 'application/octet-stream');
  res.statusCode = ok ? 200 : 404;
  res.end(existsSync(f) ? readFileSync(f) : 'not found');
}).listen(port, () => console.log(`serving dist on http://localhost:${port}`));
