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

## Adding a Blog Post or Nested Sub-Pages

### Single Post

```bash
npm run new:blog
```

Or with flags:

```bash
npm run new:blog -- --title "My New Finding" --summary "One-sentence overview." --tags "linux,notes"
```

This creates `src/content/findings/<kebab-case-slug>.mdx` → `/findings/<kebab-case-slug>`.

### Multi-Page Guides (Sub-Pages)

Organize a topic into an overview page plus sub-pages using folders under `src/content/findings/`:

```text
src/content/findings/
└── homelab/
    ├── index.mdx     → /findings/homelab
    ├── router.mdx    → /findings/homelab/router
    └── docker.mdx    → /findings/homelab/docker
```

Create them directly from the CLI:

```bash
# 1. Create the overview page
npm run new:blog -- --title "Homelab" --overview --summary "My Linux homelab setup." --tags "homelab,linux"

# 2. Create ordered sub-pages (auto-creates homelab/index.mdx if missing)
npm run new:blog -- --title "Router" --parent "homelab" --order 1 --summary "DNS, firewall, and VLANs." --tags "homelab,networking"
npm run new:blog -- --title "Docker" --parent "homelab" --order 2 --summary "Containers, compose stacks, and storage." --tags "homelab,docker"
```

- Sub-pages get automatic **breadcrumbs**, a **sidebar page switcher**, **Next / Previous** pagination, and a **Sub-pages** grid on the overview page.
- Set `draft: true` while writing: drafts appear in `npm run dev` and are automatically excluded from production builds (`npm run build` / GitHub Pages).

---

## Adding a New Project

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
