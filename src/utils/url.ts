/**
 * Resolve a path against Astro's configured BASE_URL without producing double slashes.
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (normalized === '/') {
    return base ? `${base}/` : '/';
  }
  return `${base}${normalized}`;
}

/**
 * Strip BASE_URL prefix from a pathname so active nav matching works identically
 * whether hosted at `/` or `/repo-name/`.
 */
export function stripBase(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  if (base && pathname.startsWith(base)) {
    const rest = pathname.slice(base.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname || '/';
}

/**
 * Normalize a free-form tag into a URL-safe slug used by static tag archive pages.
 */
export function tagSlug(tag: string): string {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function tagHref(section: 'projects' | 'findings', tag: string): string {
  return withBase(`/${section}/tags/${tagSlug(tag)}/`);
}
