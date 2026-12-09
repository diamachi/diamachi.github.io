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
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
  let currentIndex = 0;

  const updateControls = (): void => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (prevBtn) prevBtn.disabled = track.scrollLeft <= 4;
    if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxScroll - 4;

    let closest = 0;
    let minDist = Number.POSITIVE_INFINITY;
    slides.forEach((slide, idx) => {
      const dist = Math.abs(slide.offsetLeft - track.scrollLeft);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    currentIndex = closest;

    dots.forEach((dot, idx) => {
      const active = idx === closest;
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
      dot.classList.toggle('w-5', active);
      dot.classList.toggle('bg-[var(--accent)]', active);
      dot.classList.toggle('opacity-100', active);
      dot.classList.toggle('w-2', !active);
      dot.classList.toggle('bg-white/30', !active);
      dot.classList.toggle('opacity-60', !active);
    });
  };

  const scrollToSlide = (index: number): void => {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    const target = slides[clamped];
    if (!target) return;
    track.scrollTo({ left: target.offsetLeft, behavior });
  };

  prevBtn?.addEventListener('click', () => scrollToSlide(currentIndex - 1), {
    signal: controller.signal,
  });
  nextBtn?.addEventListener('click', () => scrollToSlide(currentIndex + 1), {
    signal: controller.signal,
  });

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => scrollToSlide(idx), { signal: controller.signal });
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
