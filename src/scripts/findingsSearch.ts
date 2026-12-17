interface PagefindResultData {
  url: string;
  meta?: { title?: string };
  excerpt?: string;
}

interface PagefindSearchHit {
  data: () => Promise<PagefindResultData>;
}

interface PagefindClient {
  init: () => Promise<void>;
  debouncedSearch: (
    query: string,
    options?: Record<string, unknown>,
    debounceMs?: number,
  ) => Promise<{ results: PagefindSearchHit[] } | null>;
}

let cleanup: (() => void) | undefined;
let pagefindPromise: Promise<PagefindClient | null> | undefined;

function loadPagefind(): Promise<PagefindClient | null> {
  if (pagefindPromise) return pagefindPromise;
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const pagefindUrl = `${base}/pagefind/pagefind.js`;
  pagefindPromise = import(/* @vite-ignore */ pagefindUrl)
    .then(async (module: PagefindClient) => {
      await module.init();
      return module;
    })
    .catch(() => null);
  return pagefindPromise;
}

function resolveResultUrl(url: string, base: string): string {
  if (!url.startsWith('/')) return url;
  if (base && (url === base || url.startsWith(`${base}/`))) return url;
  return `${base}${url}`;
}

function isTypingTarget(element: Element | null): boolean {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    (element instanceof HTMLElement && element.isContentEditable)
  );
}

export function mountFindingsSearch(): void {
  const searchInput = document.getElementById('findings-search') as HTMLInputElement | null;
  const searchResults = document.getElementById('search-results');
  const listRoot = document.querySelector<HTMLElement>('[data-findings-list]');
  const emptyState = document.querySelector<HTMLElement>('[data-finding-empty]');
  if (!searchInput || !searchResults || !listRoot) return;

  const controller = new AbortController();
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const rows = listRoot.querySelectorAll<HTMLElement>('article');
  let requestId = 0;

  const showList = (): void => {
    searchResults.innerHTML = '';
    searchResults.classList.add('hidden');
    listRoot.classList.remove('hidden');
    rows.forEach((row) => row.classList.remove('hidden'));
    emptyState?.classList.add('hidden');
  };

  const renderFallbackMatches = (query: string): void => {
    const needle = query.toLowerCase();
    let visibleCount = 0;
    searchResults.classList.add('hidden');
    listRoot.classList.remove('hidden');

    rows.forEach((row) => {
      const matches = (row.textContent ?? '').toLowerCase().includes(needle);
      row.classList.toggle('hidden', !matches);
      if (matches) visibleCount += 1;
    });

    emptyState?.classList.toggle('hidden', visibleCount > 0);
  };

  const renderResults = async (resolved: PagefindResultData[]): Promise<void> => {
    listRoot.classList.add('hidden');
    searchResults.classList.remove('hidden');
    searchResults.innerHTML = '';

    if (resolved.length === 0) {
      emptyState?.classList.remove('hidden');
      return;
    }

    emptyState?.classList.add('hidden');

    for (const item of resolved) {
      const card = document.createElement('a');
      card.href = resolveResultUrl(item.url, base);
      card.className = 'surface-card-interactive block rounded-xl p-5';

      const title = document.createElement('h3');
      title.className = 'text-base font-semibold tracking-tight text-[var(--text-primary)]';
      title.textContent = item.meta?.title ?? item.url;

      const excerpt = document.createElement('p');
      excerpt.className =
        'mt-1.5 text-sm leading-relaxed text-[var(--text-muted)] [&_mark]:rounded [&_mark]:bg-[var(--accent-soft)] [&_mark]:px-1 [&_mark]:text-[var(--accent)]';
      excerpt.innerHTML = item.excerpt ?? '';

      card.append(title, excerpt);
      searchResults.appendChild(card);
    }
  };

  const handleSearch = async (): Promise<void> => {
    const query = searchInput.value.trim();
    if (!query) {
      showList();
      return;
    }

    const currentRequest = ++requestId;
    const client = await loadPagefind();
    if (currentRequest !== requestId) return;

    if (!client) {
      renderFallbackMatches(query);
      return;
    }

    const response = await client.debouncedSearch(query, {}, 150);
    if (!response || currentRequest !== requestId) return;

    const resolved = await Promise.all(response.results.slice(0, 12).map((hit) => hit.data()));
    if (currentRequest !== requestId) return;

    await renderResults(resolved);
  };

  searchInput.addEventListener('focus', () => void loadPagefind(), {
    once: true,
    signal: controller.signal,
  });
  searchInput.addEventListener('input', () => void handleSearch(), {
    signal: controller.signal,
  });
  searchInput.addEventListener(
    'keydown',
    (event: KeyboardEvent) => {
      if (event.key === 'Escape' && searchInput.value) {
        searchInput.value = '';
        void handleSearch();
      }
    },
    { signal: controller.signal },
  );

  window.addEventListener(
    'keydown',
    (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(document.activeElement)) return;
      event.preventDefault();
      searchInput.focus();
    },
    { signal: controller.signal },
  );

  cleanup = () => controller.abort();
}

export function unmountFindingsSearch(): void {
  cleanup?.();
  cleanup = undefined;
}
