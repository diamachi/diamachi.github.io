import { getCollection, type CollectionEntry } from 'astro:content';

export type ProjectEntry = CollectionEntry<'projects'>;
export type FindingEntry = CollectionEntry<'findings'>;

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

export function getUniqueTags(entries: Array<{ data: { tags: string[] } }>): string[] {
  const tagSet = new Set<string>();
  for (const entry of entries) {
    for (const tag of entry.data.tags) {
      tagSet.add(tag);
    }
  }
  return Array.from(tagSet).sort((a, b) => a.localeCompare(b));
}
