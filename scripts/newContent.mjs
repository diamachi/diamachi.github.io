#!/usr/bin/env node
import { access, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { stdin as input, stdout as output } from 'node:process';
import { createInterface } from 'node:readline/promises';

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

function parseTags(raw) {
  return raw
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function promptIfMissing(rl, currentValue, label, fallback = '') {
  if (currentValue !== undefined) {
    return currentValue;
  }
  const suffix = fallback ? ` [${fallback}]` : '';
  const answer = (await rl.question(`${label}${suffix}: `)).trim();
  return answer || fallback;
}

function buildBlogMdx({ title, summary, date, tags, order, draft }) {
  const tagList = tags.map((tag) => `"${escapeYaml(tag)}"`).join(', ');
  const orderLine = order !== undefined ? `\norder: ${order}` : '';
  return `---
title: "${escapeYaml(title)}"
summary: "${escapeYaml(summary)}"
publishedAt: ${date}
tags: [${tagList}]${orderLine}
draft: ${draft}
---

Write your finding here.

## Key Takeaway

- Point one
- Point two
`;
}

function buildProjectMdx({ title, description, date, featured, tags, repoUrl, liveUrl }) {
  const tagList = tags.map((tag) => `"${escapeYaml(tag)}"`).join(', ');
  const optionalLines = [];
  if (repoUrl) optionalLines.push(`repoUrl: "${escapeYaml(repoUrl)}"`);
  if (liveUrl) optionalLines.push(`liveUrl: "${escapeYaml(liveUrl)}"`);
  const optionalBlock = optionalLines.length > 0 ? `\n${optionalLines.join('\n')}` : '';

  return `---
title: "${escapeYaml(title)}"
description: "${escapeYaml(description)}"
date: ${date}
featured: ${featured}
tags: [${tagList}]${optionalBlock}
---

## Overview

Describe what **${title}** does and why you built it.

## Highlights

- Key detail one
- Key detail two
`;
}

async function ensureParentOverview({ baseDir, parentPath, date, tags, draft }) {
  const indexFile = path.join(baseDir, parentPath, 'index.mdx');
  const flatFile = path.join(baseDir, `${parentPath}.mdx`);
  if ((await fileExists(indexFile)) || (await fileExists(flatFile))) {
    return null;
  }

  const folderName = parentPath.split('/').pop() || parentPath;
  const overviewTitle = toTitleCase(folderName);
  const overviewContent = buildBlogMdx({
    title: overviewTitle,
    summary: `Overview and sub-pages for ${overviewTitle}.`,
    date,
    tags,
    draft,
  });

  await mkdir(path.dirname(indexFile), { recursive: true });
  await writeFile(indexFile, overviewContent, 'utf8');
  return path.relative(process.cwd(), indexFile);
}

async function main() {
  const { flags, positionals } = parseArgs(process.argv.slice(2));
  const today = new Date().toISOString().slice(0, 10);
  const rl = createInterface({ input, output });

  try {
    let kind = positionals[0];
    if (kind !== 'blog' && kind !== 'project') {
      const answer = await promptIfMissing(rl, undefined, 'Content type (blog/project)', 'blog');
      kind = answer.toLowerCase();
      if (kind !== 'blog' && kind !== 'project') {
        throw new Error(`Unknown content type "${answer}". Expected "blog" or "project".`);
      }
    }

    const titleArg = flags.title ?? (positionals[0] === kind ? positionals[1] : positionals[0]);
    const title = await promptIfMissing(rl, titleArg, 'Title');
    if (!title) {
      throw new Error('Title is required.');
    }

    const slug = slugify(flags.slug || title);
    if (!slug) {
      throw new Error('Could not derive a valid slug from title.');
    }

    if (kind === 'blog') {
      const baseDir = path.join(process.cwd(), 'src', 'content', 'findings');
      const parentInput = await promptIfMissing(
        rl,
        flags.parent ?? (titleArg ? '' : undefined),
        'Parent folder for sub-page (optional, e.g. homelab)',
        '',
      );
      const parentPath = parentInput ? slugifyPath(parentInput) : '';
      const isOverview = flags.overview === 'true';

      const relativeTarget = isOverview
        ? path.join(parentPath, slug, 'index.mdx')
        : path.join(parentPath, `${slug}.mdx`);
      const filePath = path.join(baseDir, relativeTarget);

      if (await fileExists(filePath)) {
        throw new Error(`File already exists: ${path.relative(process.cwd(), filePath)}`);
      }

      const summary = await promptIfMissing(
        rl,
        flags.summary,
        'Short summary',
        'Notes and discoveries from building and debugging.',
      );
      const rawTags = await promptIfMissing(rl, flags.tags, 'Tags (comma-separated)', 'engineering');
      const parsedTags = parseTags(rawTags);
      const draft = flags.draft === 'true';
      const parsedOrder =
        flags.order !== undefined && Number.isInteger(Number(flags.order))
          ? Number(flags.order)
          : undefined;
      const date = flags.date || today;

      if (parentPath) {
        const createdParent = await ensureParentOverview({
          baseDir,
          parentPath,
          date,
          tags: parsedTags,
          draft,
        });
        if (createdParent) {
          console.log(`Created parent overview ${createdParent}`);
        }
      }

      const content = buildBlogMdx({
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
      return;
    }

    const targetDir = path.join(process.cwd(), 'src', 'content', 'projects');
    const filePath = path.join(targetDir, `${slug}.mdx`);
    if (await fileExists(filePath)) {
      throw new Error(`File already exists: ${path.relative(process.cwd(), filePath)}`);
    }

    const description = await promptIfMissing(
      rl,
      flags.description,
      'Short description',
      'A brief overview of the project.',
    );
    const rawTags = await promptIfMissing(rl, flags.tags, 'Tags (comma-separated)', 'typescript');
    const repoUrl = await promptIfMissing(
      rl,
      flags.repo,
      'GitHub repo URL (optional)',
      `https://github.com/diamachi/${slug}`,
    );
    const liveUrl = await promptIfMissing(
      rl,
      flags.live ?? (titleArg ? '' : undefined),
      'Live demo URL (optional)',
      '',
    );
    const featuredAnswer = await promptIfMissing(
      rl,
      flags.featured,
      'Feature on homepage? (true/false)',
      'true',
    );
    const content = buildProjectMdx({
      title,
      description,
      date: flags.date || today,
      featured: featuredAnswer.toLowerCase() === 'true',
      tags: parseTags(rawTags),
      repoUrl,
      liveUrl,
    });

    await mkdir(targetDir, { recursive: true });
    await writeFile(filePath, content, 'utf8');
    console.log(`Created ${path.relative(process.cwd(), filePath)}`);
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exit(1);
});
