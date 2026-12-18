# AGENTS.md — Coding & Performance Standards

This file defines the rules and conventions for AI coding agents working on this repository. The top priorities are **readability**, **snappy runtime performance**, and **zero unnecessary complexity**.

---

## 1. Core Philosophy

- **HTML/CSS First:** Solve layout, theming, and animations with native HTML and CSS before reaching for JavaScript.
- **Zero-JS by Default:** Keep Astro components static. Only ship client-side JavaScript when genuine interactivity is required (e.g., search, tag filtering, copy-to-clipboard).
- **Small, Focused Files:** Keep components under ~150 lines. Extract repeated UI patterns into `src/components/ui/`.
- **No Premature Abstraction:** Prefer clear, direct code over clever indirection.

---

## 2. Code Readability & Structure

- **TypeScript Strictness:** Always type component `Props` explicitly using `interface Props`. Never use `any`.
- **Naming Conventions:**
  - Components & Layouts: `PascalCase.astro` (e.g., `ProjectCard.astro`)
  - Utilities & Scripts: `camelCase.ts` (e.g., `formatDate.ts`)
  - Content files (Markdown/MDX): `kebab-case.mdx` (e.g., `building-a-static-search.mdx`)
- **Component Structure (`.astro`):**
  1. Imports (external, then internal)
  2. `interface Props` and `Astro.props` destructuring
  3. Data fetching / pure logic
  4. Semantic HTML template
  5. Scoped `<style>` (only if Tailwind utilities are insufficient)
- **Semantic HTML:** Use `<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, and `<footer>` properly. Every interactive element must be a `<button>` or `<a>`.

---

## 3. Performance & "Snappy" Standards

- **Animations:**
  - Only animate GPU-composited properties: `transform` and `opacity`.
  - **Never** animate `width`, `height`, `top`, `left`, `margin`, or `padding`.
  - Keep durations fast (`150ms–350ms`). Avoid sluggish, floaty animations.
  - Always wrap motion in `@media (prefers-reduced-motion: no-preference)`.
- **Assets & Images:**
  - Always use Astro's `<Image />` component (`astro:assets`) for automatic WebP/AVIF optimization and explicit `width`/`height` attributes to prevent layout shift (CLS).
  - Self-host fonts (e.g., `@fontsource/inter`, `@fontsource/jetbrains-mono`) or preload critical font files with `font-display: swap`.
- **Client-Side Scripts:**
  - When using `<script>` in Astro with View Transitions (`<ClientRouter />`), initialize listeners inside `document.addEventListener('astro:page-load', ...)` and clean up side effects on `astro:before-swap` to prevent memory leaks or duplicate listeners.
  - Avoid installing heavy third-party libraries (e.g., GSAP, Lodash, Moment.js) when native browser APIs suffice.

---

## 4. Styling Rules

- Use Tailwind utility classes for layout, spacing, and typography.
- Use CSS custom properties (defined in `src/styles/global.css`) for colors and design tokens so theming remains centralized.
- Keep class lists readable: group by layout → spacing → typography → visual effects.

---

## 5. GitHub Pages & Build Hygiene

- **Base Path Safety:** Never hardcode root-relative asset paths blindly if `base` is configured; use `import.meta.env.BASE_URL` or Astro's built-in URL helpers where appropriate.
- **Content Validation:** Every new project or finding must conform to `src/content.config.ts`. Exclude `draft: true` posts in production builds.
- **Verification Before Finishing:** Always run `npm run format:check`, `npx astro check`, `npm run build`, and `npm run check:links` to ensure consistent formatting, zero TypeScript errors, broken links, or schema violations. Use `npm run format` to fix formatting.
- **Project Covers:** Default covers are inline SVG icons (Lucide) on gradient tiles via `src/components/ui/ProjectCover.astro` + `src/data/projectThemes.ts`. Optional images live in `src/assets/projects/<project-slug>/` (`cover.*` preferred, any image also works) and override the default automatically via `src/utils/projectImages.ts`; keep that convention when adding projects.
- **Finding Images:** Store blog images in `src/assets/findings/<finding-slug>/` and render them in MDX with `src/components/ui/Figure.astro` so images stay grouped by post and consistent in layout.
