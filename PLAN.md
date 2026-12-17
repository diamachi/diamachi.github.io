# Personal Website & Findings Blog — Implementation Plan

## 1. Vision & Goals
Build a fast, visually refined personal portfolio and technical blog ("Findings") hosted on **GitHub Pages**. The site will showcase engineering projects, document technical notes/discoveries, and deliver smooth, purposeful animations with zero unnecessary bloat.

---

## 2. Tech Stack & Architecture
- **Framework:** [Astro](https://astro.build/) (Static Site Generation, TypeScript strict mode)
- **Styling:** Tailwind CSS v4 (utility-first, CSS variables for theming)
- **Content Engine:** Astro Content Collections (`.md` / `.mdx` with Zod schema validation)
- **Motion & Transitions:**
  - Astro native `<ClientRouter />` (View Transitions API) for seamless page transitions
  - Lightweight CSS transitions & Intersection Observer for scroll reveals (avoid heavy runtime JS animation libraries)
- **Search:** [Pagefind](https://pagefind.app/) (static build-time search index for `/findings`)
- **Syntax Highlighting:** Shiki (built into Astro)
- **Hosting & CI/CD:** GitHub Pages via GitHub Actions (`withastro/action`)

---

## 3. Aesthetic & Motion Design System
- **Theme:** Dark-first, high-contrast minimalism
  - **Background:** `#0B0C0E` (Deep charcoal)
  - **Surface / Cards:** `rgba(255, 255, 255, 0.03)` with `1px solid rgba(255, 255, 255, 0.08)` border and subtle backdrop blur
  - **Text Primary:** `#F4F4F5` | **Text Muted:** `#A1A1AA`
  - **Accent:** `#E5A95D` (Warm Amber) for links, active indicators, and subtle ambient gradients
- **Typography:**
  - **Headings & Body:** `Geist` or `Inter`
  - **Code & Metadata:** `JetBrains Mono`
- **Motion Guidelines:**
  - Micro-interactions (hovers, buttons): `150ms–200ms`
  - Page & reveal transitions: `250ms–400ms` using `cubic-bezier(0.22, 1, 0.36, 1)`
  - Strictly honor `prefers-reduced-motion: reduce`

---

## 4. Information Architecture & Routes
```text
src/
├── components/
│   ├── layout/          # Navbar, Footer, BaseHead, ReadingProgress
│   ├── ui/              # ProjectCard, PostRow, TagBadge, Callout
│   └── motion/          # Reveal.astro (lightweight scroll observer)
├── content/
│   ├── projects/        # Project showcase MDX files
│   └── findings/        # Technical blog / notes MDX files
├── layouts/
│   ├── BaseLayout.astro
│   ├── ProjectLayout.astro
│   └── PostLayout.astro
├── pages/
│   ├── index.astro      # Hero, Featured Projects (Bento), Recent Findings
│   ├── projects/
│   │   ├── index.astro  # Filterable project grid
│   │   └── [slug].astro # Detailed case study
│   ├── findings/
│   │   ├── index.astro  # Searchable & tag-filterable blog
│   │   └── [slug].astro # Article with sticky TOC & copyable code blocks
│   ├── about.astro      # Bio, stack, games, links
│   └── tags/            # Static tag archive pages for projects & findings
└── styles/
    └── global.css       # Theme tokens, typography, reduced-motion rules
```

---

## 5. Content Schemas (Zod)

### `projects` Collection
- `title`: `string`
- `description`: `string`
- `date`: `date`
- `featured`: `boolean` (default `false`)
- `tags`: `string[]`
- `repoUrl`: `string` (optional)
- `liveUrl`: `string` (optional)
- `coverImage`: `image()` (optional)

### `findings` Collection
- `title`: `string`
- `summary`: `string`
- `publishedAt`: `date`
- `updatedAt`: `date` (optional)
- `tags`: `string[]`
- `draft`: `boolean` (default `false`)

---

## 6. Execution Roadmap

### Phase 1: Foundation & Deployment
- [ ] Scaffold Astro project with TypeScript (`strict`) and Tailwind CSS.
- [ ] Configure `astro.config.mjs` with `site` and `base` (if using a project repo) for GitHub Pages.
- [ ] Add `.github/workflows/deploy.yml` for automated builds on push to `main`.
- [ ] Verify initial live deployment on GitHub Pages.

### Phase 2: Design System & Core Layout
- [ ] Define CSS custom properties, typography, and dark-first styling in `global.css`.
- [ ] Build `BaseLayout.astro` with `<ClientRouter />`, `Navbar`, and `Footer`.
- [ ] Create homepage hero, Bento grid for featured projects, and recent findings list.

### Phase 3: Content Engine & Blog Features
- [ ] Configure `src/content.config.ts` with Zod schemas for `projects` and `findings`.
- [ ] Build `/projects` and `/findings` index pages with client-side tag filtering.
- [ ] Build `PostLayout.astro` with sticky Table of Contents, reading time, and code copy buttons.
- [ ] Integrate Pagefind for static search and static tag archive pages. (RSS deferred for now.)

### Phase 4: Motion, Polish & QA
- [ ] Add lightweight scroll-reveal utility and card hover micro-interactions.
- [ ] Add Open Graph meta tags and dynamic/static social preview images.
- [ ] Run Lighthouse audit (target: 95+ across Performance, Accessibility, Best Practices, SEO).
