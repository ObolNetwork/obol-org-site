// Links shared by the header, footer and pages. All Obol hosts are obol.org.
// Discord: only https://discord.obol.org. Never use a discord.gg vanity link.

export const links = {
  launchpad: 'https://launchpad.obol.org',
  docs: 'https://docs.obol.org',
  github: 'https://github.com/ObolNetwork',
  blog: 'https://blog.obol.org',
  status: 'https://status.obol.org',
  trust: 'https://trust.obol.org',
  discord: 'https://discord.obol.org',
  x: 'https://x.com/Obol_Collective',
  linkedin: 'https://www.linkedin.com/company/obol-labs/',
  youtube: 'https://www.youtube.com/@ObolCollective',
  sdk: 'https://docs.obol.org/advanced-and-troubleshooting/advanced/create-a-dv-using-the-sdk',
  contact: 'https://tsyqz.share.hsforms.com/2Bo-ilmRKSP-Uqhw2CVHNHw',
  careers: 'https://dvlabs.tech/Job-Opportunities',
  defillama: 'https://defillama.com/protocol/obol',
  validatorBeat: 'https://validatorbeat.com',
  costOfFailure: 'https://validatorbeat.com/cost-of-failure',
  pqPost: 'https://ethresear.ch/t/distributed-validator-middlewares-and-post-quantum-signatures/26391',
  pqdv: 'https://github.com/ObolNetwork/pqdv',
  stackRepo: 'https://github.com/ObolNetwork/obol-stack',
  stackInstall: 'https://stack.obol.org',
  brewTap: 'https://github.com/ObolNetwork/homebrew-tap',
} as const;

export type NavItem = { label: string; href: string; desc?: string; external?: boolean };
export type NavGroup = { label: string; href?: string; items?: NavItem[] };

export const nav: NavGroup[] = [
  { label: 'Distributed Validators', href: '/distributed-validators' },
  { label: 'Obol Stack', href: '/stack' },
  {
    label: 'Solutions',
    items: [
      { label: 'Institutions', href: '/institutions', desc: 'Audits, controls and a primer for risk teams' },
      { label: 'Staking protocols', href: '/staking-protocols', desc: 'A resilient operator set' },
      { label: 'Operators and home stakers', href: '/operators', desc: 'Solo, squad or fleet' },
      { label: 'ETH holders', href: '/stakers', desc: 'What one failure can cost' },
    ],
  },
  {
    label: 'Developers',
    items: [
      { label: 'Docs', href: links.docs, external: true },
      { label: 'GitHub', href: links.github, external: true },
      { label: 'Agent skills', href: '/skill.md', desc: 'Skills and MCP for coding agents' },
      { label: 'Obol Validator Manager', href: '/ovm' },
      { label: 'Status', href: links.status, external: true },
    ],
  },
  {
    label: 'Company',
    items: [
      { label: 'OBOL token', href: '/obol-token' },
      { label: 'Incentives', href: '/incentives' },
      { label: 'Blog', href: links.blog, external: true },
      { label: 'Careers', href: links.careers, external: true },
      { label: 'Brand kit', href: '/ObolBranding.zip' },
    ],
  },
];

export const footer: { title: string; items: NavItem[] }[] = [
  {
    title: 'Products',
    items: [
      { label: 'Distributed Validators', href: '/distributed-validators' },
      { label: 'Obol Stack', href: '/stack' },
      { label: 'Launchpad', href: links.launchpad, external: true },
      { label: 'Validator Manager', href: '/ovm' },
    ],
  },
  {
    title: 'Solutions',
    items: [
      { label: 'Institutions', href: '/institutions' },
      { label: 'Staking protocols', href: '/staking-protocols' },
      { label: 'Operators', href: '/operators' },
      { label: 'ETH holders', href: '/stakers' },
    ],
  },
  {
    title: 'Developers',
    items: [
      { label: 'Docs', href: links.docs, external: true },
      { label: 'GitHub', href: links.github, external: true },
      { label: 'SDK', href: links.sdk, external: true },
      { label: 'Agent skills', href: '/skill.md' },
      { label: 'llms.txt', href: '/llms.txt' },
      { label: 'Status', href: links.status, external: true },
    ],
  },
  {
    title: 'Company',
    items: [
      { label: 'OBOL token', href: '/obol-token' },
      { label: 'Incentives', href: '/incentives' },
      { label: 'Blog', href: links.blog, external: true },
      { label: 'Careers', href: links.careers, external: true },
      { label: 'Contact', href: links.contact, external: true },
    ],
  },
  {
    title: 'Trust',
    items: [
      { label: 'Trust Center', href: links.trust, external: true },
      { label: 'Threat model', href: '/charon_threat_model.pdf' },
      { label: 'Privacy', href: '/privacy-policy' },
      { label: 'Terms', href: '/terms.pdf' },
      { label: 'MiCA whitepaper', href: '/mica.pdf' },
    ],
  },
];

export const audits = [
  { name: 'Sigma Prime', href: '/charon_sigma_prime_assessment.pdf' },
  { name: 'Quantstamp', href: '/charon_quantstamp_assessment.pdf' },
  { name: 'Trail of Bits', href: '/charon_trail_of_bits_assessment.pdf', note: 'Pedersen DKG' },
];

// Build flags. Flip in one place.
export const flags = {
  // Show the Homebrew install option on /stack. Off until the cask's Mac install test passes.
  brew: process.env.OBOL_SITE_BREW === 'true',
};
