import { getCollection, type CollectionEntry } from 'astro:content';

import { tagSlug } from '@/utils/url';

export type ProjectEntry = CollectionEntry<'projects'>;
export type FindingEntry = CollectionEntry<'findings'>;

export interface FindingHierarchy {
  parent: FindingEntry | null;
  children: FindingEntry[];
  siblings: FindingEntry[];
  prev: FindingEntry | null;
  next: FindingEntry | null;
}

export async function getSortedProjects(): Promise<ProjectEntry[]> {
  const projects = await getCollection('projects');
  return projects.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPublishedFindings(): Promise<FindingEntry[]> {
  const findings = await getCollection('findings', ({ data }) =>
    import.meta.env.PROD ? !data.draft : true,
  );
  return findings.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export function getParentFindingId(id: string): string | null {
  const lastSlash = id.lastIndexOf('/');
  return lastSlash === -1 ? null : id.slice(0, lastSlash);
}

export function sortSubPages(entries: FindingEntry[]): FindingEntry[] {
  return [...entries].sort((a, b) => {
    const orderA = a.data.order ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.data.order ?? Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) {
      return orderA - orderB;
    }
    return a.data.title.localeCompare(b.data.title);
  });
}

export function getChildFindingsMap(allFindings: FindingEntry[]): Map<string, FindingEntry[]> {
  const map = new Map<string, FindingEntry[]>();
  for (const entry of allFindings) {
    const parentId = getParentFindingId(entry.id);
    if (!parentId) continue;
    const list = map.get(parentId) ?? [];
    list.push(entry);
    map.set(parentId, list);
  }
  for (const [key, list] of map.entries()) {
    map.set(key, sortSubPages(list));
  }
  return map;
}

export function getTopLevelFindings(allFindings: FindingEntry[]): FindingEntry[] {
  const ids = new Set(allFindings.map((entry) => entry.id));
  return allFindings.filter((entry) => {
    const parentId = getParentFindingId(entry.id);
    return parentId === null || !ids.has(parentId);
  });
}

export function getFindingHierarchy(
  allFindings: FindingEntry[],
  current: FindingEntry,
): FindingHierarchy {
  const byId = new Map(allFindings.map((entry) => [entry.id, entry]));
  const childMap = getChildFindingsMap(allFindings);

  const parentId = getParentFindingId(current.id);
  const parent = parentId ? (byId.get(parentId) ?? null) : null;
  const children = childMap.get(current.id) ?? [];
  const siblings = parentId ? (childMap.get(parentId) ?? []) : [];

  let prev: FindingEntry | null = null;
  let next: FindingEntry | null = null;
  if (siblings.length > 0) {
    const index = siblings.findIndex((item) => item.id === current.id);
    if (index > 0) prev = siblings[index - 1] ?? null;
    if (index >= 0 && index < siblings.length - 1) next = siblings[index + 1] ?? null;
  }

  return { parent, children, siblings, prev, next };
}

export function getUniqueTags(entries: Array<{ data: { tags: string[] } }>): string[] {
  // One archive per URL, even when authors vary capitalization or spacing.
  const labels = new Map<string, string>();
  for (const { data } of entries) {
    for (const tag of data.tags) {
      const slug = tagSlug(tag);
      if (!labels.has(slug)) labels.set(slug, tag);
    }
  }
  return [...labels.values()].sort((a, b) => a.localeCompare(b));
}

export function getProjectsByTag(projects: ProjectEntry[], tag: string): ProjectEntry[] {
  const target = tagSlug(tag);
  return projects.filter(({ data }) => data.tags.some((label) => tagSlug(label) === target));
}

/** Include the overview when a nested article matches the tag. */
export function getFindingsByTag(allFindings: FindingEntry[], tag: string): FindingEntry[] {
  const target = tagSlug(tag);
  const matches = new Set<string>();
  for (const { id, data } of allFindings) {
    if (!data.tags.some((label) => tagSlug(label) === target)) continue;
    for (let key: string | null = id; key; key = getParentFindingId(key)) {
      matches.add(key);
    }
  }
  return getTopLevelFindings(allFindings).filter(({ id }) => matches.has(id));
}

/**
 * Suggest up to `limit` other top-level findings, preferring shared tags and recent posts.
 */
export function getRelatedFindings(
  allFindings: FindingEntry[],
  current: FindingEntry,
  limit = 3,
): FindingEntry[] {
  const currentTags = new Set(current.data.tags.map((tag) => tag.toLowerCase()));
  return getTopLevelFindings(allFindings)
    .filter((entry) => entry.id !== current.id && entry.id !== getParentFindingId(current.id))
    .map((entry) => ({
      entry,
      sharedTags: entry.data.tags.filter((tag) => currentTags.has(tag.toLowerCase())).length,
    }))
    .sort(
      (a, b) =>
        b.sharedTags - a.sharedTags ||
        b.entry.data.publishedAt.getTime() - a.entry.data.publishedAt.getTime(),
    )
    .slice(0, limit)
    .map(({ entry }) => entry);
}
