/**
 * Wrap markdown tables in a scroll container so wide tables don't cause
 * page-level horizontal overflow on small screens.
 */
export function rehypeTableWrapper() {
  const visit = (node) => {
    if (!node || typeof node !== 'object' || !Array.isArray(node.children)) return;

    node.children = node.children.map((child) => {
      visit(child);
      if (child.type === 'element' && child.tagName === 'table') {
        return {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-wrap'] },
          children: [child],
        };
      }
      return child;
    });
  };

  return (tree) => visit(tree);
}

export default rehypeTableWrapper;
