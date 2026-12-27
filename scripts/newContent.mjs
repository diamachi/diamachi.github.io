#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { access, mkdir, readdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { stdin as input, stdout as output } from 'node:process';
import { createInterface } from 'node:readline/promises';

const CONTENT_ROOT = path.join(process.cwd(), 'src', 'content');
const PROJECTS_DIR = path.join(CONTENT_ROOT, 'projects');
const FINDINGS_DIR = path.join(CONTENT_ROOT, 'findings');
const PROJECT_ASSETS_DIR = path.join(process.cwd(), 'src', 'assets', 'projects');
const COVER_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.avif'];
const EDITOR_APPS = ['Visual Studio Code', 'VSCodium', 'Cursor', 'Zed', 'Windsurf'];

/* -------------------------------------------------------------------------- */
/* Small helpers                                                              */
/* -------------------------------------------------------------------------- */

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function slugifyPath(value) {
  return value
    .split('/')
    .map((segment) => slugify(segment))
    .filter(Boolean)
    .join('/');
}

function toTitleCase(slug) {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function escapeYaml(value) {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function parseTags(raw) {
  return raw
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
}

function formatTagList(tags) {
  return tags.map((tag) => `"${escapeYaml(tag)}"`).join(', ');
}

function parseArgs(argv) {
  const flags = {};
  const positionals = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positionals.push(arg);
      continue;
    }

    const key = arg.slice(2);
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) {
      flags[key] = next;
      i += 1;
    } else {
      flags[key] = 'true';
    }
  }

  return { flags, positionals };
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function askIfMissing(rl, currentValue, label, fallback = '') {
  if (currentValue !== undefined) return currentValue;
  const suffix = fallback ? ` [${fallback}]` : '';
  const answer = (await rl.question(`${label}${suffix}: `)).trim();
  return answer || fallback;
}

function findInstalledEditor() {
  const appDirs = ['/Applications', path.join(homedir(), 'Applications')];
  for (const app of EDITOR_APPS) {
    if (appDirs.some((dir) => existsSync(path.join(dir, `${app}.app`)))) return app;
  }
  return null;
}

function openInEditor(filePath, flags) {
  if (flags['no-open'] === 'true') return;

  const editor = findInstalledEditor();
  if (!editor) {
    console.log('Tip: install VS Code, VSCodium, or Cursor to have new files open automatically.');
    return;
  }

  const child = spawn('open', ['-a', editor, path.resolve(filePath)], {
    stdio: 'ignore',
    detached: true,
  });
  child.on('error', () => {});
  child.unref();
  console.log(`Opened in ${editor}.`);
}

/* -------------------------------------------------------------------------- */
/* Templates                                                                  */
/* -------------------------------------------------------------------------- */

function buildFindingTemplate({ title, summary, date, tags, order, draft }) {
  const orderLine = order !== undefined ? `\norder: ${order}` : '';
  return `---
title: "${escapeYaml(title)}"
summary: "${escapeYaml(summary)}"
publishedAt: ${date}
tags: [${formatTagList(tags)}]${orderLine}
draft: ${draft}
---

Write your finding here.

## Key Takeaway

- Point one
- Point two
`;
}

function buildProjectTemplate({ title, description, date, tags, repoUrl, liveUrl }) {
  const optionalLines = [];
  if (repoUrl) optionalLines.push(`repoUrl: "${escapeYaml(repoUrl)}"`);
  if (liveUrl) optionalLines.push(`liveUrl: "${escapeYaml(liveUrl)}"`);
  const optionalBlock = optionalLines.length > 0 ? `\n${optionalLines.join('\n')}` : '';

  return `---
title: "${escapeYaml(title)}"
description: "${escapeYaml(description)}"
date: ${date}
tags: [${formatTagList(tags)}]${optionalBlock}
---

## Overview

Describe what **${title}** does and why you built it.

## Highlights

- Key detail one
- Key detail two
`;
}

/* -------------------------------------------------------------------------- */
/* Findings                                                                   */
/* -------------------------------------------------------------------------- */

// Astro maps flat files and folder overviews to the same URL.
function existingFinding(id) {
  const base = path.join(FINDINGS_DIR, id);
  return [base, path.join(base, 'index')]
    .flatMap((name) => [name + '.mdx', name + '.md'])
    .find((file) => existsSync(file));
}

async function ensureParentOverview({ parentPath, date, tags, draft }) {
  if (existingFinding(parentPath)) return null;
  const indexFile = path.join(FINDINGS_DIR, parentPath, 'index.mdx');

  const folderName = parentPath.split('/').pop() || parentPath;
  const overviewTitle = toTitleCase(folderName);
  const content = buildFindingTemplate({
    title: overviewTitle,
    summary: `Overview and sub-pages for ${overviewTitle}.`,
    date,
    tags,
    draft,
  });

  await mkdir(path.dirname(indexFile), { recursive: true });
  await writeFile(indexFile, content, 'utf8');
  return path.relative(process.cwd(), indexFile);
}

async function createFinding({ flags, title, rl, today }) {
  const slug = slugify(flags.slug || title);
  if (!slug) throw new Error('Could not derive a valid slug from title.');

  const parentPath = flags.parent ? slugifyPath(flags.parent) : '';
  if (slug === 'index' || parentPath === 'tags' || parentPath.startsWith('tags/')) {
    throw new Error('Choose a different slug. This name is reserved for a collection route.');
  }
  const isOverview = flags.overview === 'true';

  const relativeTarget = isOverview
    ? path.join(parentPath, slug, 'index.mdx')
    : path.join(parentPath, `${slug}.mdx`);
  const filePath = path.join(FINDINGS_DIR, relativeTarget);

  const existing = existingFinding(path.join(parentPath, slug));
  if (existing) {
    throw new Error(`Finding already exists: ${path.relative(process.cwd(), existing)}`);
  }

  const summary = await askIfMissing(
    rl,
    flags.summary,
    'Short summary',
    'Notes and discoveries from building and debugging.',
  );
  const rawTags = await askIfMissing(rl, flags.tags, 'Tags (comma-separated)', 'notes');
  const parsedTags = parseTags(rawTags);
  const draft = flags.draft === 'true';
  const parsedOrder =
    flags.order !== undefined && Number.isInteger(Number(flags.order))
      ? Number(flags.order)
      : undefined;
  const date = flags.date || today;

  if (parentPath) {
    const createdParent = await ensureParentOverview({
      parentPath,
      date,
      tags: parsedTags,
      draft,
    });
    if (createdParent) console.log(`Created parent overview ${createdParent}`);
  }

  const content = buildFindingTemplate({
    title,
    summary,
    date,
    tags: parsedTags,
    order: parsedOrder,
    draft,
  });

  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, content, 'utf8');
  console.log(`Created ${path.relative(process.cwd(), filePath)}`);
  console.log('Edit that file to write the post. Run `npm run dev` to preview it.');
  openInEditor(filePath, flags);
}

/* -------------------------------------------------------------------------- */
/* Projects                                                                   */
/* -------------------------------------------------------------------------- */

async function findCoverFile(slug) {
  // Preferred: src/assets/projects/<slug>/cover.<ext> (or any image in that folder)
  try {
    const folder = path.join(PROJECT_ASSETS_DIR, slug);
    const files = (await readdir(folder))
      .filter((file) => COVER_EXTENSIONS.includes(path.extname(file).toLowerCase()))
      .sort((a, b) => a.localeCompare(b));
    const cover =
      files.find((file) => path.basename(file, path.extname(file)) === 'cover') ?? files[0];
    if (cover) return `${slug}/${cover}`;
  } catch {
    // Folder does not exist; try the legacy flat file below.
  }

  // Legacy: src/assets/projects/<slug>.<ext>
  try {
    const files = await readdir(PROJECT_ASSETS_DIR);
    return files.find((file) => {
      const ext = path.extname(file).toLowerCase();
      return path.basename(file, ext) === slug && COVER_EXTENSIONS.includes(ext);
    });
  } catch {
    return undefined;
  }
}

async function createProject({ flags, title, rl, today }) {
  const slug = slugify(flags.slug || title);
  if (!slug) throw new Error('Could not derive a valid slug from title.');

  const filePath = path.join(PROJECTS_DIR, `${slug}.mdx`);
  if (await fileExists(filePath)) {
    throw new Error(`File already exists: ${path.relative(process.cwd(), filePath)}`);
  }

  const description = await askIfMissing(
    rl,
    flags.description,
    'Short description',
    'A brief overview of the project.',
  );
  const rawTags = await askIfMissing(rl, flags.tags, 'Tags (comma-separated)', 'typescript');
  const repoUrl = flags.repo ?? `https://github.com/diamachi/${slug}`;
  const liveUrl = flags.live ?? '';

  const content = buildProjectTemplate({
    title,
    description,
    date: flags.date || today,
    tags: parseTags(rawTags),
    repoUrl,
    liveUrl,
  });

  await mkdir(PROJECTS_DIR, { recursive: true });
  await writeFile(filePath, content, 'utf8');
  console.log(`Created ${path.relative(process.cwd(), filePath)}`);

  const cover = await findCoverFile(slug);
  if (cover) {
    console.log(`Cover found: src/assets/projects/${cover} (attached automatically)`);
  } else {
    console.log(
      `Using the default icon. Optional: drop a cover at src/assets/projects/${slug}/cover.png`,
    );
  }
  console.log('Edit that file for both the project card and the project page.');
  console.log('Run `npm run dev` to preview it.');
  openInEditor(filePath, flags);
}

/* -------------------------------------------------------------------------- */
/* Entry point                                                                */
/* -------------------------------------------------------------------------- */

async function main() {
  const { flags, positionals } = parseArgs(process.argv.slice(2));
  const today = new Date().toISOString().slice(0, 10);
  const rl = createInterface({ input, output });

  try {
    let kind = positionals[0];
    if (kind !== 'blog' && kind !== 'project') {
      const answer = await askIfMissing(rl, undefined, 'Content type (blog/project)', 'blog');
      kind = answer.toLowerCase();
      if (kind !== 'blog' && kind !== 'project') {
        throw new Error(`Unknown content type "${answer}". Expected "blog" or "project".`);
      }
    }

    const titleArg = flags.title ?? (positionals[0] === kind ? positionals[1] : positionals[0]);
    const title = await askIfMissing(rl, titleArg, 'Title');
    if (!title) throw new Error('Title is required.');

    if (kind === 'blog') {
      await createFinding({ flags, title, rl, today });
    } else {
      await createProject({ flags, title, rl, today });
    }
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exit(1);
});
