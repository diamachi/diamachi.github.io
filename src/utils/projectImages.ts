import type { ImageMetadata } from 'astro';

import type { ProjectEntry } from '@/utils/content';

const projectCovers = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/projects/*.{png,jpg,jpeg,webp,avif}',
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
 * Frontmatter `coverImage` wins; otherwise any file in `src/assets/projects/`
 * named `<project-slug>.<ext>` is picked up automatically.
 */
export function getProjectCover(project: ProjectEntry): ImageMetadata | undefined {
  if (project.data.coverImage) return project.data.coverImage;

  const entry = Object.entries(projectCovers).find(
    ([path]) => fileNameWithoutExtension(path) === project.id,
  );
  return entry?.[1].default;
}
