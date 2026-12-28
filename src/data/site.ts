const linkedin = 'https://www.linkedin.com/in/peeyush-yadav/';
const github = 'https://github.com/diamachi';
const email = 'peeyush.work.14@gmail.com';

export interface SocialLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
}

export interface InterestItem {
  label: string;
  italic?: boolean;
}

export type InterestIcon = 'tech' | 'music' | 'books' | 'series' | 'games';

export interface InterestGroup {
  icon: InterestIcon;
  label: string;
  items: readonly InterestItem[];
}

export const SITE = {
  name: 'Diamachi',
  fullName: 'Peeyush Yadav',
  handle: '@diamachi',
  title: 'Peeyush Yadav (Diamachi)',
  description:
    'Personal site of Peeyush Yadav (@diamachi): consultant in Bengaluru, experience, interests, lightweight local-first projects, and technical findings.',
  tagline: 'Management consulting analyst in Bengaluru building lightweight, local-first tools.',
  location: 'Bengaluru, India',
  role: 'Management Consulting Analyst',
  education: 'IIM Calcutta · IIT (ISM) Dhanbad',
  email,
  linkedin,
  github,
  githubLabel: github.replace('https://', ''),
  intro:
    'Management consulting analyst in Bengaluru by day. After hours, I build small local-first tools, tinker with homelabs, and spend plenty of time with music, books, and good stories.',
  platforms: ['Linux', 'Windows', 'macOS', 'Android', 'iOS'],
  featuredProjects: ['brufin', 'open-rapoo'],
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects/' },
    { label: 'Findings', href: '/findings/' },
  ],
  socials: [
    { label: 'GitHub', href: github, external: true },
    { label: 'LinkedIn', href: linkedin, external: true },
    { label: 'Email', href: `mailto:${email}`, external: false },
  ] satisfies SocialLink[],
  experience: [
    {
      company: 'Accenture S&C',
      role: 'Management Consulting Analyst',
      period: 'Aug 2025 – Present',
    },
    {
      company: 'CosBE',
      role: 'Business Operations Associate (Intern)',
      period: 'Apr – May 2024',
    },
    {
      company: 'Updater (Minden)',
      role: 'DevOps Engineer (Intern)',
      period: 'Mar – May 2023',
    },
    {
      company: 'Toyokoh',
      role: 'Software Engineer (Intern)',
      period: 'May – Jun 2022',
    },
    {
      company: 'Turn The Bus',
      role: 'Live Project · Engagement Plan',
      period: '2024',
    },
  ] satisfies ExperienceItem[],
  interests: [
    {
      icon: 'tech',
      label: 'Tech',
      items: [
        { label: 'Self-hosted homelabs' },
        { label: 'Hardware reverse-engineering' },
        { label: 'Local AI' },
        { label: 'Sim racing' },
      ],
    },
    {
      icon: 'music',
      label: 'Music',
      items: [
        { label: 'Sleep Token' },
        { label: 'Poets of the Fall' },
        { label: 'The 1975' },
        { label: 'Joji' },
      ],
    },
    {
      icon: 'books',
      label: 'Books',
      items: [
        { label: 'The Lord of the Rings', italic: true },
        { label: '1984', italic: true },
        { label: 'Sherlock Holmes', italic: true },
      ],
    },
    {
      icon: 'series',
      label: 'Series',
      items: [
        { label: 'Dark', italic: true },
        { label: 'Initial D', italic: true },
        { label: 'Gintama', italic: true },
      ],
    },
    {
      icon: 'games',
      label: 'Games',
      items: [
        { label: 'Valorant' },
        { label: 'Satisfactory' },
        { label: 'Battlefield 6' },
        { label: 'Assetto Corsa' },
        { label: 'Forza Horizon 6' },
      ],
    },
  ] satisfies InterestGroup[],
} as const;
