// Network figures, fetched once at build time. The browser never calls an API
// (the CSP sets connect-src 'none'). A daily deploy hook rebuilds the site.
//
// If the API is down or returns something implausible, the build uses the last
// good value from stats-fallback.json instead of rendering a zero.
import fallback from './stats-fallback.json';

const SUMMARY_URL = 'https://api.obol.tech/v1/lock/network/summary/mainnet';

export type Stats = { ethStaked: number; asOf: string; live: boolean };

let cached: Promise<Stats> | undefined;

async function load(): Promise<Stats> {
  if (process.env.OBOL_SITE_OFFLINE === 'true') return { ...fallback, live: false };
  try {
    const res = await fetch(SUMMARY_URL, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = (await res.json()) as { eth_staked?: unknown };
    const eth = Number(body.eth_staked);
    // Sanity bounds: refuse anything that looks like a broken response.
    if (!Number.isFinite(eth) || eth < fallback.ethStaked * 0.5 || eth > 10_000_000) {
      throw new Error(`implausible eth_staked: ${String(body.eth_staked)}`);
    }
    return { ethStaked: Math.round(eth), asOf: new Date().toISOString().slice(0, 10), live: true };
  } catch (err) {
    console.warn(`[stats] using fallback (${fallback.asOf}): ${(err as Error).message}`);
    return { ...fallback, live: false };
  }
}

export function getStats(): Promise<Stats> {
  cached ??= load();
  return cached;
}

export const formatEth = (n: number) => new Intl.NumberFormat('en-US').format(n);
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );
