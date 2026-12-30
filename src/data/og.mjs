// Share images (Open Graph / X cards), one per page. scripts/make-og.mjs renders
// them to public/og/<slug>.png; Base.astro picks the image by page slug and falls
// back to the homepage image. `art` picks the right-hand illustration.
export const ogPages = {
  home: { eyebrow: 'Distributed validators · Obol Stack', title: 'Securing and powering the Ethereum economy.', art: 'cluster' },
  'distributed-validators': { eyebrow: 'Distributed validators', title: 'One validator. Many operators. No single point of failure.', art: 'cluster-off' },
  stack: { eyebrow: 'Obol Stack', title: 'Run Ethereum.\nRun your agents.\nGet paid.', art: 'stack', theme: 'stack' },
  stakers: { eyebrow: 'For ETH holders', title: 'Your stake is only as safe as its weakest key.', art: 'cluster-off' },
  operators: { eyebrow: 'Operators and home stakers', title: 'Run a DV solo, with a squad, or across a professional fleet.', art: 'cluster' },
  institutions: { eyebrow: 'Institutions', title: 'Staking infrastructure your risk team can sign off on.', art: 'cluster' },
  'staking-protocols': { eyebrow: 'Staking protocols', title: 'A resilient operator set, without changing your architecture.', art: 'cluster' },
  ovm: { eyebrow: 'Obol Validator Manager', title: 'Programmable staking. Your validator, your rules.', art: 'cluster' },
  'obol-token': { eyebrow: 'OBOL token', title: 'The Schelling Point of the Obol ecosystem.', art: 'cluster' },
  incentives: { eyebrow: 'OBOL Incentives', title: 'Earn OBOL for staking on distributed validators.', art: 'cluster' },
  kr: { eyebrow: '분산 검증자 · 오볼 스택', title: '무한으로 확장하는 이더리움 경제를 선도하다', art: 'cluster', lang: 'ko' },
};

/** The image path and alt text for a page slug ('home' for /). */
export function ogFor(slug) {
  const key = slug in ogPages ? slug : 'home';
  const p = ogPages[key];
  return { image: `/og/${key}.png`, alt: `${p.eyebrow}: ${p.title.replace(/\n/g, ' ')}` };
}
