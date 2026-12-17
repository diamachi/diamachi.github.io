let cleanup: (() => void) | undefined;

export function mountBlogCarousel(): void {
  const root = document.querySelector<HTMLElement>('[data-blog-carousel]');
  if (!root) return;

  const track = root.querySelector<HTMLElement>('[data-carousel-track]');
  const prevBtn = root.querySelector<HTMLButtonElement>('[data-carousel-prev]');
  const nextBtn = root.querySelector<HTMLButtonElement>('[data-carousel-next]');
  const slides = Array.from(root.querySelectorAll<HTMLElement>('[data-carousel-slide]'));
  const dots = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]'));
  if (!track || slides.length === 0) return;

  const controller = new AbortController();
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';
  let currentIndex = 0;

  const slideStart = (slide: HTMLElement): number =>
    slide.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;

  const updateControls = (): void => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (prevBtn) prevBtn.disabled = track.scrollLeft <= 4;
    if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxScroll - 4;

    let closest = 0;
    let minDistance = Number.POSITIVE_INFINITY;
    slides.forEach((slide, index) => {
      const distance = Math.abs(slideStart(slide) - track.scrollLeft);
      if (distance < minDistance) {
        minDistance = distance;
        closest = index;
      }
    });
    currentIndex = closest;

    dots.forEach((dot, index) => {
      const active = index === closest;
      dot.setAttribute('aria-current', active ? 'true' : 'false');
      const indicator = dot.querySelector<HTMLElement>('[data-carousel-dot-indicator]');
      if (!indicator) return;
      indicator.classList.toggle('w-5', active);
      indicator.classList.toggle('bg-[var(--accent)]', active);
      indicator.classList.toggle('w-2', !active);
      indicator.classList.toggle('bg-white/30', !active);
      indicator.classList.toggle('group-hover:bg-white/50', !active);
    });
  };

  const scrollToSlide = (index: number): void => {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    const target = slides[clamped];
    if (!target) return;
    track.scrollTo({ left: slideStart(target), behavior: scrollBehavior });
  };

  prevBtn?.addEventListener('click', () => scrollToSlide(currentIndex - 1), {
    signal: controller.signal,
  });
  nextBtn?.addEventListener('click', () => scrollToSlide(currentIndex + 1), {
    signal: controller.signal,
  });

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => scrollToSlide(index), { signal: controller.signal });
  });

  track.addEventListener(
    'keydown',
    (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        scrollToSlide(currentIndex + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        scrollToSlide(currentIndex - 1);
      }
    },
    { signal: controller.signal },
  );

  let rafId = 0;
  const onScroll = (): void => {
    if (rafId === 0) {
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateControls();
      });
    }
  };

  track.addEventListener('scroll', onScroll, { passive: true, signal: controller.signal });
  window.addEventListener('resize', onScroll, { passive: true, signal: controller.signal });
  updateControls();

  cleanup = () => {
    controller.abort();
    if (rafId !== 0) window.cancelAnimationFrame(rafId);
  };
}

export function unmountBlogCarousel(): void {
  cleanup?.();
  cleanup = undefined;
}
