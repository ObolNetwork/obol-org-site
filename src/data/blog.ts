// Latest posts from blog.obol.org, read from its RSS feed at build time.
// Falls back to a fixed list if the feed can't be read.
export type Post = { title: string; href: string; date: string };

const FEED = 'https://blog.obol.org/rss/';
const fallback: Post[] = [
  { title: 'How safe is your stake? Find out with ValidatorBeat.', href: 'https://blog.obol.org/validator-beat/', date: '2026-10-29' },
  { title: 'DSRV Moves Lido Stake onto Obol', href: 'https://blog.obol.org/dsrv-cmv2-obol/', date: '2026-09-15' },
  { title: 'Two Clients. One Cluster.', href: 'https://blog.obol.org/two-dv-clients/', date: '2026-08-19' },
];

const decode = (s: string) =>
  s.replace(/^<!\[CDATA\[|\]\]>$/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").trim();

let cached: Promise<Post[]> | undefined;

async function load(): Promise<Post[]> {
  if (process.env.OBOL_SITE_OFFLINE === 'true') return fallback;
  try {
    const res = await fetch(FEED, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const posts = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 3).map(([, item]) => {
      const title = decode(item.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
      const href = decode(item.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? '');
      const pub = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1];
      return { title, href, date: pub ? new Date(pub).toISOString().slice(0, 10) : '' };
    });
    // Only https links on the blog host.
    if (posts.length < 3 || posts.some((p) => !p.title || !p.href.startsWith('https://blog.obol.org/'))) {
      throw new Error('unexpected feed shape');
    }
    return posts;
  } catch (err) {
    console.warn(`[blog] using fallback posts: ${(err as Error).message}`);
    return fallback;
  }
}

export function getPosts(): Promise<Post[]> {
  cached ??= load();
  return cached;
}
