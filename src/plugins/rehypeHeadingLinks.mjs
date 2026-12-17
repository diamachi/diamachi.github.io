import GithubSlugger from 'github-slugger';

/**
 * Assign heading ids (matching Astro's slugger) and append a small anchor link
 * to h2/h3 headings so sections can be linked directly.
 */
export function rehypeHeadingLinks() {
  const slugger = new GithubSlugger();

  const textOf = (node) => {
    if (node.type === 'text') return node.value;
    if (!Array.isArray(node.children)) return '';
    return node.children.map(textOf).join('');
  };

  const visit = (node) => {
    if (!node || typeof node !== 'object') return;

    if (/^h[1-6]$/.test(node.tagName ?? '')) {
      const id = node.properties?.id ?? slugger.slug(textOf(node));
      node.properties = { ...node.properties, id };

      if (node.tagName === 'h2' || node.tagName === 'h3') {
        node.children.push({
          type: 'element',
          tagName: 'a',
          properties: {
            href: `#${id}`,
            className: ['heading-anchor'],
            ariaLabel: 'Link to this section',
          },
          children: [{ type: 'text', value: '#' }],
        });
      }
    }

    if (Array.isArray(node.children)) {
      node.children.forEach(visit);
    }
  };

  return (tree) => visit(tree);
}

export default rehypeHeadingLinks;
