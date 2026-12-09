export interface SocialLink {
  label: string;
  href: string;
  external?: boolean;
}

export const SITE = {
  name: 'Diamachi',
  fullName: 'Peeyush Yadav',
  handle: '@diamachi',
  title: 'Peeyush Yadav (Diamachi) — Projects & Findings',
  description:
    'Personal site of Peeyush Yadav (@diamachi): local-first software, hardware utilities, Android tools, homelab notes, and technical findings.',
  tagline:
    'Consultant in Bangalore building local-first apps, hardware utilities, Android tools, and self-hosted Linux infrastructure.',
  location: 'Bangalore, India',
  role: 'Consultant',
  availability: 'Bangalore · Building local-first & hardware tools',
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
    { area: 'Languages', items: ['TypeScript', 'Rust', 'Kotlin', 'Go'] },
    { area: 'Apps & UI', items: ['React', 'Astro', 'Tauri', 'Capacitor'] },
    { area: 'Infrastructure', items: ['Linux', 'Docker', 'GitHub Actions', 'Mermaid'] },
    { area: 'Focus Areas', items: ['Local-First', 'USB HID', 'Android IR/TV', 'Homelab'] },
  ],
} as const;
