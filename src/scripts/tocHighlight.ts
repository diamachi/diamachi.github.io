let cleanup: (() => void) | undefined;

export function mountTocHighlight(): void {
  const tocLinks = document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]');
  if (tocLinks.length === 0 || !('IntersectionObserver' in window)) return;

  const linkMap = new Map<string, HTMLAnchorElement>();
  tocLinks.forEach((link) => {
    const slug = link.dataset.tocLink;
    if (slug) linkMap.set(slug, link);
  });

  const setActive = (slug: string): void => {
    linkMap.forEach((link, key) => {
      const active = key === slug;
      link.classList.toggle('text-[var(--accent)]', active);
      link.classList.toggle('font-medium', active);
      link.classList.toggle('text-[var(--text-muted)]', !active);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target.id) {
          setActive(entry.target.id);
          break;
        }
      }
    },
    { rootMargin: '-80px 0px -65% 0px', threshold: 0 },
  );

  linkMap.forEach((_, slug) => {
    const heading = document.getElementById(slug);
    if (heading) observer.observe(heading);
  });

  cleanup = () => observer.disconnect();
}

export function unmountTocHighlight(): void {
  cleanup?.();
  cleanup = undefined;
}
