// Scroll reveal. Content is visible by default; the hidden state only exists after this script adds `reveal-ready`.
export {};
const root = document.documentElement;
const items = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

try {
  if (!reduce && root.getAttribute('data-motion') !== 'off' && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    root.classList.add('reveal-ready');
    items.forEach((el) => io.observe(el));
  }
} catch {
  root.classList.remove('reveal-ready');
  items.forEach((el) => el.classList.add('is-visible'));
}
