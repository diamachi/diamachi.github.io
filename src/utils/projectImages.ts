import type { ImageMetadata } from 'astro';

import type { ProjectEntry } from '@/utils/content';

const PROJECTS_PREFIX = '/src/assets/projects/';

const projectCovers = import.meta.glob<{ default: ImageMetadata }>(
  [
    '/src/assets/projects/*.{png,jpg,jpeg,webp,avif}',
    '/src/assets/projects/**/*.{png,jpg,jpeg,webp,avif}',
  ],
  { eager: true },
);

function fileNameWithoutExtension(path: string): string {
  return (
    path
      .split('/')
      .pop()
      ?.replace(/\.[^.]+$/, '') ?? ''
  );
}

/**
 * Resolve a project's cover image.
 * Frontmatter `coverImage` wins; otherwise images in
 * `src/assets/projects/<project-slug>/` are picked up automatically (`cover.*`
 * first, then the first image alphabetically). A legacy file at
 * `src/assets/projects/<project-slug>.<ext>` is also supported.
 */
export function getProjectCover(project: ProjectEntry): ImageMetadata | undefined {
  if (project.data.coverImage) return project.data.coverImage;

  const entries = Object.entries(projectCovers).sort(([a], [b]) => a.localeCompare(b));

  const folderEntries = entries.filter(([path]) =>
    path.startsWith(`${PROJECTS_PREFIX}${project.id}/`),
  );
  const folderCover =
    folderEntries.find(([path]) => fileNameWithoutExtension(path) === 'cover') ?? folderEntries[0];
  if (folderCover) return folderCover[1].default;

  const legacyCover = entries.find(([path]) => {
    const relativePath = path.slice(PROJECTS_PREFIX.length);
    return !relativePath.includes('/') && fileNameWithoutExtension(path) === project.id;
  });
  return legacyCover?.[1].default;
}
