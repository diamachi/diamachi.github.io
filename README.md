# diamachi.github.io

Personal portfolio and technical blog (**Findings**) for **Peeyush Yadav (`@diamachi`)**, built with Astro, Tailwind CSS v4, Pagefind, and deployed to GitHub Pages.

## Quick Start

```bash
npm install
npm run dev           # local dev server at http://localhost:4321
npm run format        # format everything with Prettier
npm run check         # TypeScript / Astro diagnostics
npm run build         # production build + Pagefind search index
npm run check:links   # verify internal links in dist/
```

---

## Recommended Editor

**VSCodium**, **VS Code**, or **Cursor** all work with the same `.vscode/` configuration.

This repo ships a `.vscode/` setup so everything works immediately:

1. Open this folder in your editor (from a terminal: `codium .`).
2. Accept the recommended extensions (all four are available on Open VSX, which VSCodium uses):
   - **Astro** (`astro-build.astro-vscode`) — syntax highlighting, IntelliSense, diagnostics
   - **Prettier** (`esbenp.prettier-vscode`) — format on save (config in `.prettierrc.json`)
   - **Tailwind CSS IntelliSense** (`bradlc.vscode-tailwindcss`) — class autocomplete
   - **MDX** (`unifiedjs.vscode-mdx`) — MDX support
3. Use **Terminal → Run Task…** for one-click tasks: **New blog post**, **New project**, **Dev server**, **Build site**.

When you create a post or project from the terminal, the generated file opens automatically in VSCodium/VS Code/Cursor/Zed if installed (`--no-open` to disable).

---

## TL;DR — Adding & Editing Content

| I want to…                                                   | Do this                                                                         |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Add a blog post                                              | `npm run new:blog` → edit `src/content/findings/<slug>.mdx`                     |
| Add a project                                                | `npm run new:project` → edit `src/content/projects/<slug>.mdx`                  |
| Edit a project card **or** its page                          | Edit frontmatter (card/header) or MDX body in `src/content/projects/<slug>.mdx` |
| Edit a blog post                                             | Edit `src/content/findings/<slug>.mdx`                                          |
| Change my name, intro, email, socials, experience, interests | Edit `src/data/site.ts`                                                         |
| Change a project icon/accent                                 | Edit `src/data/projectThemes.ts` or drop an image (below)                       |
| Use my own project image                                     | Add `src/assets/projects/<slug>/cover.png` (auto-attached)                      |

---

## Adding & Editing a Project

```bash
npm run new:project
```

The CLI asks only for **title**, **short description**, and **tags**. Everything else gets a sensible default and can be edited in the generated file.

Non-interactive with flags:

```bash
npm run new:project -- \
  --title "New Tool" \
  --description "What it does in one sentence." \
  --tags "rust,cli" \
  --repo "https://github.com/diamachi/new-tool" \
  --live "https://diamachi.github.io/new-tool/"
```

Optional flags: `--slug`, `--date YYYY-MM-DD`, `--repo ""` (no repo), `--live ""`.

This creates `src/content/projects/<slug>.mdx` → `/projects/<slug>/`. Every project automatically appears on `/projects/`; control which ones appear in the homepage **Selected Projects** section via `SITE.featuredProjects` in `src/data/site.ts`.

### Editing a project

One file controls both the card and the page: `src/content/projects/<slug>.mdx`.

```mdx
---
title: 'BruFin' # card + page title
description: 'One-sentence pitch.' # card + page summary
date: 2026-12-07 # card date
tags: ['typescript', 'local-first'] # card tags + /projects/tags/<tag>/
repoUrl: 'https://github.com/diamachi/BruFin'
liveUrl: 'https://diamachi.github.io/brufin/'
---

## Overview

Everything below the frontmatter is the project page content.
```

- **Frontmatter** = project card + detail-page header.
- **Body** = the content shown after clicking the card.
- `repoUrl` / `liveUrl` drive the detail-page buttons: **Visit Website ↗** + **Source ↗** when `liveUrl` exists, otherwise **Visit Project ↗** linking to the repo.
- `tags` generate `/projects/tags/<tag>/` archive pages.

### Project covers & icons

By default, project cards use a compact Reddit-style header: the project name appears in its accent color on the left with a small gradient icon tile (inline SVG from [Lucide](https://lucide.dev), ISC license) on the right — no image files required. Themes are chosen automatically from tags, and per-project overrides live in `src/data/projectThemes.ts`:

```ts
const PROJECT_THEMES = {
  brufin: { accent: '#5EEAD4', icon: 'wallet' },
  'aula-studio': { accent: '#F59E0B', icon: 'keyboard' },
};
```

To use your own image instead, keep it in a folder named after the project slug:

```text
src/assets/projects/<project-slug>/cover.png   (also .jpg, .jpeg, .webp, .avif)
```

`cover.*` is preferred; any other image in that folder also works (first alphabetically). It is picked up automatically as a compact thumbnail and optimized to WebP by Astro — no frontmatter edit needed. Delete the folder/file to fall back to the icon. To use a different filename, set `coverImage` manually in frontmatter. Legacy flat files at `src/assets/projects/<project-slug>.png` are still supported.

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

## Adding & Editing a Finding (Blog Post)

Fastest path:

```bash
npm run new:blog -- "My Post Title"
```

Answer **summary** and **tags** (press Enter to accept defaults). The generated `src/content/findings/my-post-title.mdx` opens in your editor automatically. Write your post below the frontmatter, run `npm run dev`, and preview at `http://localhost:4321/findings/my-post-title/`.

Or just run `npm run new:blog` and it will ask for **title**, **short summary**, and **tags**.

- Edit the generated `src/content/findings/<slug>.mdx` → `/findings/<slug>/` to write the post.
- To make a post a draft, set `draft: true` in frontmatter (or pass `--draft`). Drafts show in `npm run dev` but are excluded from production builds.

Or with flags:

```bash
npm run new:blog -- \
  --title "My New Finding" \
  --summary "One-sentence overview." \
  --tags "linux,notes"
```

- Tags automatically generate `/findings/tags/<tag>/` pages.
- Headings (`##` / `###`) get anchor links, a sticky desktop table of contents, a mobile collapsible TOC, reading time, reading progress, and copy buttons on code blocks.
- Search on `/findings/` is powered by Pagefind at build time.

### Finding images

Keep a post's images in a folder named after the finding slug:

```text
src/assets/findings/<finding-slug>/
├── overview.png
├── network.png
└── ...
```

Import them in the MDX file and render through the shared `Figure` component (responsive Astro `<Image>`, rounded border, caption):

```mdx
import Figure from '@/components/ui/Figure.astro';
import overview from '@/assets/findings/homelab-setup/overview.png';

<Figure
  src={overview}
  alt="Homarr dashboard overview"
  caption="Atlas Preview in Homarr — host health, storage usage, and weather at a glance."
/>
```

Use `size="md"` for small panels so they stay centered at a comfortable width.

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

- `fullName`, `handle`, `role`, `location`, `intro`, `colleges` (`education` is derived from it)
- `email`, `linkedin`, `github` (hero CTA, Elsewhere section, footer)
- `experience` (company marquee), `interests` (icon-chip list), `featuredProjects` (homepage preview)
- `platforms` (JSON-LD `knowsAbout`), `nav`, `socials`

Update the homepage, footer, meta description, and structured data from that one file.

---

## Formatting & Code Quality

Prettier is configured with the Astro and Tailwind plugins (`.prettierrc.json`):

```bash
npm run format        # format all files
npm run format:check  # CI-safe check (no writes)
```

Pull requests / pushes run `format:check`, `astro check`, `npm run build`, and `npm run check:links` via `.github/workflows/deploy.yml`.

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
├── assets/
│   ├── findings/          # Finding images grouped in <finding-slug>/ folders
│   ├── hero/              # Homepage hero artwork
│   └── projects/          # Optional custom project images in <project-slug>/ folders
├── components/
│   ├── layout/            # BaseHead, Navbar (mobile popover menu), Footer, ReadingProgress, PostSidebar, MobileToc
│   ├── motion/            # Reveal.astro (progressive enhancement; visible without JS)
│   └── ui/                # HomeHero, ExperienceStrip, InterestsGrid, ProjectCard, ProjectCover, PostRow, FeaturedFinding, Figure, RelatedFindings, SubPageList, TagBadge, Callout, CodeCopy
├── content/
│   ├── projects/          # Project MDX files (frontmatter = card, body = page)
│   └── findings/          # Blog / notes MDX files
├── data/
│   ├── site.ts            # Single source of truth for personal info
│   └── projectThemes.ts   # Default cover gradient accents + Lucide SVG icons
├── layouts/               # BaseLayout, PostLayout, ProjectLayout
├── pages/                 # Routes: /, /projects/, /findings/, /about/ (redirects to /), tag archives, 404
├── plugins/               # rehypeHeadingLinks (adds # anchors to headings)
├── scripts/               # Client behavior: findingsSearch, tocHighlight
├── styles/global.css      # Theme tokens, component classes, prose styles
└── utils/                 # content queries, url helpers, project image resolver, reading time, dates
```
