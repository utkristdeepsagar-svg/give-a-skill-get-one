import { useEffect } from 'react';

export function useScrollReveal(dependencyKey?: string) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>('.ss-reveal'),
    );
    if (elements.length === 0) return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' },
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [dependencyKey]);
}
