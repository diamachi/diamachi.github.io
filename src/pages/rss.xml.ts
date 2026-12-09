import rss from '@astrojs/rss';
import type { APIContext } from 'astro';

import { SITE } from '@/data/site';
import { getPublishedFindings } from '@/utils/content';
import { withBase } from '@/utils/url';

export async function GET(context: APIContext) {
  const findings = await getPublishedFindings();
  const baseSite = new URL(
    import.meta.env.BASE_URL,
    context.site ?? 'https://diamachi.github.io',
  ).toString();

  return rss({
    title: `${SITE.name} — Findings`,
    description: SITE.description,
    site: baseSite,
    items: findings.map((post) => ({
      title: post.data.title,
      pubDate: post.data.publishedAt,
      description: post.data.summary,
      link: withBase(`/findings/${post.id}/`),
      categories: post.data.tags,
    })),
  });
}
