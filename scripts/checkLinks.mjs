#!/usr/bin/env node
/**
 * Lightweight post-build check: every internal href in dist/ must resolve to a
 * file, and internal page links must use trailing slashes.
 */
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

// GitHub Pages adds the base path to URLs, but Astro writes files directly to dist.
const basePath = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const DIST_DIR = path.join(process.cwd(), 'dist');

async function collectHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectHtmlFiles(fullPath)));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(fullPath);
    }
  }
  return files;
}

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function extractHrefs(html) {
  const hrefs = [];
  const pattern = /\shref="([^"]+)"/g;
  let match;
  while ((match = pattern.exec(html)) !== null) {
    hrefs.push(match[1]);
  }
  return hrefs;
}

function resolveDistPath(cleanPath) {
  if (!cleanPath || cleanPath === '/') return path.join(DIST_DIR, 'index.html');
  if (cleanPath.endsWith('/')) return path.join(DIST_DIR, cleanPath, 'index.html');
  return path.join(DIST_DIR, cleanPath);
}

const htmlFiles = await collectHtmlFiles(DIST_DIR);
const problems = new Set();

for (const htmlFile of htmlFiles) {
  const html = await readFile(htmlFile, 'utf8');
  const page = `/${path.relative(DIST_DIR, htmlFile)}`;

  for (const href of extractHrefs(html)) {
    if (!href.startsWith('/') || href.startsWith('//')) continue;

    const cleanPath = href.split('#')[0].split('?')[0];
    if (basePath && !cleanPath.startsWith(`${basePath}/`)) {
      problems.add(`${page}: link outside base path -> ${href}`);
      continue;
    }

    const hasExtension = path.extname(cleanPath) !== '';

    if (cleanPath && !hasExtension && !cleanPath.endsWith('/')) {
      problems.add(`${page}: missing trailing slash -> ${href}`);
    }

    if (!(await exists(resolveDistPath(cleanPath.slice(basePath.length))))) {
      problems.add(`${page}: broken internal link -> ${href}`);
    }
  }
}

if (problems.size > 0) {
  console.error(`Found ${problems.size} internal link issue(s):`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

console.log(`Checked ${htmlFiles.length} HTML files: all internal links resolve.`);
