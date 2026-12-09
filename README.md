# diamachi.github.io

Personal portfolio and technical blog (**Findings**) for **Peeyush Yadav (`@diamachi`)**, built with Astro, Tailwind CSS v4, Pagefind, and deployed to GitHub Pages.

## Local Development

```bash
npm install
npm run dev
```

Run typechecks and production build (including the Pagefind search index):

```bash
npm run check
npm run build
```

---

## Adding a New Blog Post (Finding)

Run the interactive generator:

```bash
npm run new:blog
```

Or pass flags directly:

```bash
npm run new:blog -- --title "My New Finding" --summary "One-sentence overview." --tags "linux,homelab"
```

This creates `src/content/findings/<kebab-case-slug>.mdx`:

```mdx
---
title: "My New Finding"
summary: "One-sentence overview."
publishedAt: 2026-12-09
tags: ["linux", "homelab"]
draft: false
---
```

- Set `draft: true` while writing: drafts appear in `npm run dev` and are automatically excluded from production builds (`npm run build` / GitHub Pages).
- New published posts automatically appear in the homepage **Current Blogs** carousel, `/findings`, `/rss.xml`, and Pagefind search.

---

## Adding a New Project

Run the interactive generator:

```bash
npm run new:project
```

Or pass flags directly:

```bash
npm run new:project -- --title "New Tool" --description "What it does." --tags "rust,cli" --repo "https://github.com/diamachi/new-tool"
```

This creates `src/content/projects/<kebab-case-slug>.mdx`:

```mdx
---
title: "New Tool"
description: "What it does."
date: 2026-12-09
featured: true
tags: ["rust", "cli"]
repoUrl: "https://github.com/diamachi/new-tool"
---
```

- Set `featured: true` to show the project in the homepage **Current Projects** section (all projects appear on `/projects`).
- Optional `coverImage` supports local images under `src/assets/` optimized via Astro's `<Image />`.

---

## Customizing Profile & Stack

Edit `src/data/site.ts` to update your bio, location, links, and tech stack. Pushing to `main` automatically builds and deploys via `.github/workflows/deploy.yml`.
