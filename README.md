# obol.org

The source of [obol.org](https://obol.org): a static [Astro](https://astro.build) site served by Cloudflare Pages.

Every file that obol.org served from this repo before the rebuild (PDFs, `llms.txt`, `llms-full.txt`,
`skill.md`, logos, `assets/`, `techne/`) lives unchanged in `public/` and keeps its URL. The build fails if
any of them goes missing or changes (`scripts/asset-manifest.json`). To add or replace a PDF, put it in
`public/` and, if it replaces an old file on purpose, update the manifest in the same PR.

## Develop

```bash
npm ci
npm run dev        # http://localhost:4321
npm run build      # builds dist/ and runs scripts/check-dist.mjs
node scripts/serve-dist.mjs   # serves dist/ with the headers from public/_headers
```

Node 26 (`.nvmrc`; 24 or later works locally). Builds fetch two things at build time: the value secured from `api.obol.tech` and the
latest posts from the blog's RSS feed. Each falls back to a stored value if the fetch fails, and
`OBOL_SITE_OFFLINE=true` skips both.

| Variable | Effect |
|---|---|
| `OBOL_SITE_OFFLINE=true` | Don't fetch; use the stored figures and posts |
| `OBOL_SITE_BREW=true` | Show the Homebrew install option on /stack |
| `OBOL_SITE_NOINDEX=true` | Staging: send `X-Robots-Tag: noindex` everywhere and disallow all in `robots.txt` |

## Security

The site loads no third-party scripts, styles, fonts or images, and is served with a strict content
security policy (`public/_headers`): no inline scripts or styles, and `connect-src 'none'`. That means:

- no `style="..."` attributes or `<style>` tags in markup; put styles in a component's `<style>` block,
  which Astro emits as a file;
- no inline `<script>`; component `<script>` blocks are bundled to files;
- no images or fonts from other hosts.

`scripts/check-dist.mjs` enforces this on every build. Discord links must be https://discord.obol.org.

Dependencies are pinned to exact versions. `.npmrc` resolves only versions published at least 7 days ago
(`min-release-age`, npm 11 or later), never runs install scripts, and refuses an unsupported Node (`engine-strict`). Dependabot waits the same 7 days.
GitHub Actions are pinned to commits in `.github/workflows/actions.lock`; after changing a `uses:` line,
run `gh actions-lock` (from `github/gh-actions-lock`) and commit the lockfile.

## Deploy

Cloudflare Pages builds this repo through its Git integration: no Cloudflare credentials live in GitHub.

| Setting | Value |
|---|---|
| Production branch | `main` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment | `NODE_VERSION=26` |
| Preview deployments | every other branch, at `<branch>.obol-org-site.pages.dev` |

Pages installs dependencies with `npm ci` before the build. A failed build leaves the last good
deployment live, and any earlier deployment can be rolled back to from the Pages dashboard.

- **Checks:** `.github/workflows/ci.yml` runs the same build and `check-dist` on every pull request.
  Branch protection on `main` should require it, plus `verify-lockfile`, and a review.
- **Daily rebuild:** the build-time figures are refreshed by `.github/workflows/rebuild.yml`, which calls a
  Pages deploy hook stored as the `PAGES_DEPLOY_HOOK_URL` secret. GitHub turns scheduled workflows off after
  60 days without commits to the default branch; merging a Dependabot PR is enough to keep it on.

## Layout

| Path | What |
|---|---|
| `src/pages/` | One file per page |
| `src/components/` | Header, footer, diagrams and sections |
| `src/data/` | Links, nav, build-time data |
| `src/styles/global.css` | Theme tokens (dark default, light via `prefers-color-scheme`) |
| `public/_headers`, `public/_redirects` | Cloudflare Pages headers and redirects |
| `.github/` | CI, daily rebuild, Dependabot, actions lockfile |
| `scripts/gen-cluster-css.mjs` | Generates the cluster diagram keyframes (`src/components/cluster-anim.css`) |
| `scripts/make-og.mjs` | Renders the share images in `src/data/og.mjs` to `public/og/` with headless Chrome; run it after changing a page's share text and commit the PNGs |
| `scripts/utm.mjs` | Adds `utm_source=obol.org&utm_medium=website&utm_content=<page>` to links to the docs and the contact form at build time |
