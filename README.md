# diamachi.github.io

Personal portfolio and technical blog (**Findings**) for **Peeyush Yadav (`@diamachi`)**, built with Astro, Tailwind CSS v4, Pagefind, and deployed to GitHub Pages.

## Quick Start

```bash
npm install
npm run dev          # local dev server
npm run check        # TypeScript / Astro diagnostics
npm run build        # production build + Pagefind search index
npm run check:links  # verify internal links in dist/
```

---

## Adding a Project

```bash
npm run new:project
```

Or pass flags directly:

```bash
npm run new:project -- \
  --title "New Tool" \
  --description "What it does in one sentence." \
  --tags "rust,cli" \
  --repo "https://github.com/diamachi/new-tool" \
  --live "https://diamachi.github.io/new-tool/"
```

This creates `src/content/projects/<kebab-case-slug>.mdx` → `/projects/<slug>/`.

### Project cover images

Drop an image at:

```text
src/assets/projects/<slug>.png   (also .jpg, .jpeg, .webp, .avif)
```

It is picked up automatically — no frontmatter edit needed. Astro optimizes it to WebP automatically. Without an image, cards fall back to initials on a subtle gradient. To use a different filename, set `coverImage` manually in the frontmatter.

Other project frontmatter fields:

- `featured: true` shows the project in the homepage **Current Projects** section (all projects appear on `/projects/`).
- `repoUrl` and `liveUrl` add the **Source ↗** and **Visit Website ↗** buttons on the detail page.
- `tags` are lowercased automatically by the CLI and generate `/projects/tags/<tag>/` archive pages.

Project pages are MDX, so you can use headings, lists, code blocks, tables, and components:

```mdx
import Callout from '@/components/ui/Callout.astro';

## Overview

Describe what the project does.

<Callout type="tip" title="Try it">
  Local-first and open source.
</Callout>
```

---

## Adding a Finding (Blog Post)

```bash
npm run new:blog
```

Or with flags:

```bash
npm run new:blog -- \
  --title "My New Finding" \
  --summary "One-sentence overview." \
  --tags "linux,notes"
```

This creates `src/content/findings/<kebab-case-slug>.mdx` → `/findings/<slug>/`.

- Set `draft: true` (or pass `--draft`) while writing. Drafts appear in `npm run dev` and are excluded from production builds.
- Tags automatically generate `/findings/tags/<tag>/` pages.
- Headings (`##` / `###`) get anchor links, a sticky desktop table of contents, a mobile collapsible TOC, reading time, reading progress, and copy buttons on code blocks.
- Search on `/findings/` is powered by Pagefind at build time.

### Multi-page guides (sub-pages)

Organize a topic as an overview page plus ordered sub-pages:

```text
src/content/findings/
└── my-guide/
    ├── index.mdx     → /findings/my-guide/
    ├── part-one.mdx  → /findings/my-guide/part-one/
    └── part-two.mdx  → /findings/my-guide/part-two/
```

Create them from the CLI:

```bash
# 1. Overview page
npm run new:blog -- --title "My Guide" --overview --summary "Overview." --tags "notes"

# 2. Ordered sub-pages (auto-creates my-guide/index.mdx if missing)
npm run new:blog -- --title "Part One" --parent "my-guide" --order 1 --summary "First part." --tags "notes"
npm run new:blog -- --title "Part Two" --parent "my-guide" --order 2 --summary "Second part." --tags "notes"
```

Sub-pages get breadcrumbs, a sidebar page switcher, Previous / Next pagination, and a sub-pages grid on the overview.

---

## Editing Profile, Links & Copy

Everything personal lives in **`src/data/site.ts`**:

- `fullName`, `handle`, `role`, `location`, `intro`, `tagline`
- `email`, `linkedin`, `github` (hero CTA, footer, About page)
- `platforms` (hero chips) and `games` (About page)
- `stack`, `nav`, `socials`

Update the homepage hero, About page, footer, meta description, and structured data from that one file.

---

## Assets & SEO

- `public/og-default.png` — 1200×630 social preview image (referenced by Open Graph / Twitter tags).
- `public/apple-touch-icon.png`, `public/icon-192.png`, `public/icon-512.png`, `public/favicon.svg`, `public/site.webmanifest`
- `public/robots.txt` — includes the sitemap URL (update if the domain changes).
- Structured data (JSON-LD: `Person`, `WebSite`, `BlogPosting`, `SoftwareSourceCode`) and all meta tags live in `src/components/layout/BaseHead.astro`.

RSS was intentionally removed for now; it can be re-added later as `src/pages/rss.xml.ts`.

---

## Project Structure

```text
src/
├── assets/projects/       # Auto-attached project cover images (<slug>.png)
├── components/
│   ├── layout/            # BaseHead, Navbar (mobile popover menu), Footer, ReadingProgress, PostSidebar
│   ├── motion/            # Reveal.astro (progressive enhancement; visible without JS)
│   └── ui/                # ProjectCard, PostRow, BlogCarousel, RelatedFindings, SubPageList, TagBadge, Callout, CodeCopy
├── content/
│   ├── projects/          # Project MDX files
│   └── findings/          # Blog / notes MDX files
├── data/site.ts           # Single source of truth for personal info
├── layouts/               # BaseLayout, PostLayout, ProjectLayout
├── pages/                 # Routes: /, /projects, /findings, /about, tag archives, 404
├── plugins/               # rehypeHeadingLinks (adds # anchors to headings)
├── scripts/               # Client behavior: blogCarousel, findingsSearch, tocHighlight
├── styles/global.css      # Theme tokens, component classes, prose styles
└── utils/                 # content queries, url helpers, project image resolver, reading time, dates
```

Deployments run automatically from `main` via `.github/workflows/deploy.yml` (`astro check`, `npm run build`, `npm run check:links`).
