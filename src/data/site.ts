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
    'Personal site of Peeyush Yadav (@diamachi): lightweight, local-first apps and tools for Linux, Windows, macOS, Android, and iOS.',
  tagline: 'Consultant in Bangalore building lightweight, local-first apps with minimal bloat.',
  location: 'Bangalore, India',
  role: 'Consultant',
  email: 'peeyush.work.14@gmail.com',
  linkedin: 'https://www.linkedin.com/in/peeyush-yadav/',
  github: 'https://github.com/diamachi',
  intro:
    'Consultant in Bangalore building lightweight, local-first apps and tools for hardware I use every day.',
  platforms: ['Linux', 'Windows', 'macOS', 'Android', 'iOS'],
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects/' },
    { label: 'Findings', href: '/findings/' },
    { label: 'About', href: '/about/' },
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com/diamachi', external: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/peeyush-yadav/', external: true },
    { label: 'Email', href: 'mailto:peeyush.work.14@gmail.com', external: false },
  ] satisfies SocialLink[],
  games: ['Valorant', 'Satisfactory', 'Battlefield 6', 'Assetto Corsa', 'Forza Horizon 6'],
} as const;
