// Renders the share images in src/data/og.mjs to public/og/<slug>.png (1200x630)
// with headless Chrome and the self-hosted fonts. A maintenance tool, not part of
// the build: run it after changing a page's share text and commit the PNGs.
//
//   node scripts/make-og.mjs [slug ...]
//
// CHROME overrides the browser binary (default: google-chrome). The Korean image
// needs a Noto Sans KR woff2 (weight 600 or 700) in OG_KR_FONT; without it, the
// Korean image is skipped.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ogPages } from '../src/data/og.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const font = (p) => `data:font/woff2;base64,${readFileSync(join(root, 'node_modules', p)).toString('base64')}`;
const sans = font('@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2');
const mono = font('@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2');
const kr = process.env.OG_KR_FONT && existsSync(process.env.OG_KR_FONT)
  ? `data:font/woff2;base64,${readFileSync(process.env.OG_KR_FONT).toString('base64')}` : null;
const logo = readFileSync(join(root, 'public/obol.svg'), 'utf8').replace('width="103" height="24"', 'width="172" height="40"');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const themes = {
  default: { accent: '#2fe4ab', glow: 'rgba(47, 228, 171, 0.16)', glow2: 'rgba(23, 198, 216, 0.08)' },
  stack: { accent: '#c9b8ff', glow: 'rgba(123, 77, 255, 0.26)', glow2: 'rgba(23, 198, 216, 0.10)' },
};

// The hero diagram: four operators around one validator; `off` draws operator 4 offline.
function cluster(off) {
  const ops = [[90, 90], [470, 90], [90, 390], [470, 390]];
  const links = ops.map(([x, y], i) => off && i === 3
    ? `<line x1="${x}" y1="${y}" x2="280" y2="240" stroke="#f0a04b" stroke-width="2" stroke-dasharray="4 6"/>`
    : `<line x1="${x}" y1="${y}" x2="280" y2="240" stroke="#2fe4ab" stroke-width="2" stroke-opacity="0.55"/>`).join('');
  const nodes = ops.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="30" fill="#132427" stroke="${off && i === 3 ? '#f0a04b' : '#2fe4ab'}" stroke-width="2.5"${off && i === 3 ? ' stroke-dasharray="5 5"' : ''}/><text x="${x}" y="${y + 7}" text-anchor="middle" font-family="DM Sans" font-weight="600" font-size="21" fill="#e8f1f2">${i + 1}</text>`).join('');
  return `<svg viewBox="0 0 560 480" width="470" height="403">
    ${links}
    <circle cx="280" cy="240" r="96" fill="none" stroke="#2fe4ab" stroke-opacity="0.18" stroke-width="2"/>
    <path d="M280 172l60 34v68l-60 34-60-34v-68z" fill="#132427" stroke="#2fe4ab" stroke-width="2.5"/>
    <text x="280" y="236" text-anchor="middle" font-family="DM Sans" font-weight="600" font-size="20" fill="#e8f1f2">Validator</text>
    <circle cx="260" cy="266" r="6" fill="#2fe4ab"/><circle cx="280" cy="266" r="6" fill="#2fe4ab"/><circle cx="300" cy="266" r="6" fill="#2fe4ab"/>
    ${nodes}
  </svg>`;
}

// The Obol Stack: three layers, network at the bottom, agents on top.
function stack() {
  // Each layer is a flat diamond; labels sit on the part not covered by the layer above.
  const layer = (y, fill, stroke, label, ly) => `<g transform="translate(0 ${y})">
    <path d="M230 0 L440 90 L230 180 L20 90 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
    <text x="230" y="${ly}" text-anchor="middle" font-family="DM Mono" font-size="17" letter-spacing="3" fill="#e8f1f2">${label}</text></g>`;
  return `<svg viewBox="0 0 460 420" width="440" height="402">
    ${layer(230, '#141030', '#17c6d8', 'ETHEREUM', 140)}
    ${layer(115, '#1b1442', '#7b4dff', 'SERVICES', 140)}
    ${layer(0, '#251a5c', '#c9b8ff', 'AGENTS', 96)}
  </svg>`;
}

function page(slug, p) {
  const t = themes[p.theme ?? 'default'];
  const len = p.title.length;
  const size = p.lang === 'ko' ? 60 : len > 52 ? 56 : len > 40 ? 62 : 68;
  const art = p.art === 'stack' ? stack() : cluster(p.art === 'cluster-off');
  return `<!doctype html><html lang="${p.lang ?? 'en'}"><head><meta charset="utf-8"><style>
  @font-face { font-family: 'DM Sans'; src: url(${sans}) format('woff2'); font-weight: 100 1000; }
  @font-face { font-family: 'DM Mono'; src: url(${mono}) format('woff2'); font-weight: 500; }
  ${kr ? `@font-face { font-family: 'Noto Sans KR'; src: url(${kr}) format('woff2'); font-weight: 600 700; }` : ''}
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body {
    position: relative; background: #091011; color: #e8f1f2;
    font-family: 'DM Sans', 'Noto Sans KR', sans-serif;
    background-image:
      radial-gradient(640px 460px at 88% 18%, ${t.glow}, transparent 70%),
      radial-gradient(520px 420px at 72% 100%, ${t.glow2}, transparent 70%);
  }
  .grid {
    position: absolute; inset: 0;
    background-image: linear-gradient(#1f3539 1px, transparent 1px), linear-gradient(90deg, #1f3539 1px, transparent 1px);
    background-size: 36px 36px; opacity: 0.55;
    -webkit-mask-image: linear-gradient(90deg, transparent 30%, #000 75%);
  }
  .copy { position: absolute; left: 72px; top: 64px; bottom: 60px; width: 640px; display: flex; flex-direction: column; }
  .logo { color: #f4f3ec; height: 40px; }
  .mid { margin-top: auto; margin-bottom: auto; }
  .eyebrow { font-family: 'DM Mono', 'Noto Sans KR', monospace; font-weight: 500; font-size: 22px; letter-spacing: 0.12em; text-transform: uppercase; color: ${t.accent}; }
  h1 { margin-top: 22px; font-size: ${size}px; line-height: 1.07; font-weight: 600; letter-spacing: ${p.lang === 'ko' ? '-0.01em' : '-0.03em'}; white-space: pre-line; word-break: keep-all; }
  .url { font-family: 'DM Mono', monospace; font-size: 22px; color: #a9c3c8; letter-spacing: 0.02em; }
  .art { position: absolute; right: 56px; top: 50%; transform: translateY(-50%); }
  </style></head><body>
  <div class="grid"></div>
  <div class="copy">
    <div class="logo">${logo}</div>
    <div class="mid"><p class="eyebrow">${esc(p.eyebrow)}</p><h1>${esc(p.title)}</h1></div>
    <p class="url">obol.org${slug === 'home' ? '' : `/${slug}`}</p>
  </div>
  <div class="art">${art}</div>
  </body></html>`;
}

const want = process.argv.slice(2);
const tmp = mkdtempSync(join(tmpdir(), 'obol-og-'));
mkdirSync(join(root, 'public/og'), { recursive: true });
try {
  for (const [slug, p] of Object.entries(ogPages)) {
    if (want.length && !want.includes(slug)) continue;
    if (p.lang === 'ko' && !kr) { console.warn(`skip ${slug}: set OG_KR_FONT to a Noto Sans KR woff2`); continue; }
    const html = join(tmp, `${slug}.html`);
    const out = join(root, 'public/og', `${slug}.png`);
    writeFileSync(html, page(slug, p));
    execFileSync(process.env.CHROME ?? 'google-chrome', [
      '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--force-device-scale-factor=1',
      '--window-size=1200,630', '--virtual-time-budget=3000', `--screenshot=${out}`, `file://${html}`,
    ], { stdio: 'ignore' });
    console.log(`wrote public/og/${slug}.png`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
