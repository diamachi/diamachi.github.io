export interface SocialLink {
  label: string;
  href: string;
  external?: boolean;
}

export const SITE = {
  name: 'Diamachi',
  author: 'Diamachi',
  title: 'Diamachi — Systems, Web & Technical Findings',
  description:
    'Personal engineering portfolio and technical findings blog covering systems design, web performance, and developer tooling.',
  tagline: 'Building fast software, documenting what breaks, and writing down what works.',
  location: 'Earth / Remote',
  availability: 'Open to interesting systems & product engineering problems',
  email: 'hello@example.com',
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects' },
    { label: 'Findings', href: '/findings' },
    { label: 'About', href: '/about' },
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com/diamachi', external: true },
    { label: 'RSS', href: '/rss.xml', external: false },
  ] satisfies SocialLink[],
  stack: [
    { area: 'Languages', items: ['TypeScript', 'Rust', 'Go', 'SQL'] },
    { area: 'Web & UI', items: ['Astro', 'Tailwind CSS', 'Web Components', 'Vite'] },
    { area: 'Infrastructure', items: ['Linux', 'Docker', 'GitHub Actions', 'Cloudflare'] },
    { area: 'Tooling', items: ['Neovim', 'Ghostty', 'tmux', 'ripgrep'] },
  ],
} as const;
