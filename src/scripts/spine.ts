// Trace spine: lights nodes as the packet (scroll progress) reaches them, plus header scrollspy.
import { spineProgress } from '../utils/trace';

const main = document.getElementById('main');
const spine = document.querySelector<HTMLElement>('[data-spine]');
const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-spine-node]'));
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
const ids = ['about', 'experience', 'projects', 'skills', 'leadership', 'education', 'contact'];

// Scrollspy on the header links.
const sections = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
const hero = document.querySelector<HTMLElement>('.hero');
if (sections.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        // The hero has no nav link, so reaching it clears the current marker.
        const id = e.target === hero ? '' : e.target.id;
        links.forEach((a) => {
          if (id && a.getAttribute('href')?.split('#')[1] === id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      }
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
  );
  sections.forEach((s) => io.observe(s));
  if (hero) io.observe(hero);
}

if (main && spine && nodes.length) {
  const mq = window.matchMedia('(min-width: 1024px)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let tops: number[] = [];
  let ticking = false;

  // The spine only renders at >= 1024px, so narrower viewports skip the forced layout reads.
  const measure = () => {
    if (!mq.matches) return;
    const mt = main.getBoundingClientRect().top;
    tops = nodes.map((n) => {
      const target = document.getElementById(n.dataset.target ?? '');
      const h = target?.querySelector('h2');
      return h ? h.getBoundingClientRect().top - mt : 0;
    });
    nodes.forEach((n, i) => (n.style.top = `${tops[i]}px`));
    spine.style.top = `${tops[0]}px`;
    spine.style.height = `${Math.max(0, tops[tops.length - 1] - tops[0])}px`;
  };

  const update = () => {
    ticking = false;
    if (!mq.matches) return;
    if (reduce.matches || document.documentElement.getAttribute('data-motion') === 'off') {
      spine.style.setProperty('--fill', '1');
      nodes.forEach((n) => n.classList.add('is-lit'));
      return;
    }
    const rect = main.getBoundingClientRect();
    const r = spineProgress({
      scrollY: window.scrollY,
      vh: window.innerHeight,
      mainTop: rect.top + window.scrollY,
      mainHeight: main.offsetHeight,
      nodeTops: tops,
    });
    spine.style.setProperty('--fill', String(r.fill));
    nodes.forEach((n, i) => n.classList.toggle('is-lit', r.lit[i]));
  };
  const request = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  measure();
  document.documentElement.classList.add('spine-live');
  update();
  window.addEventListener('scroll', request, { passive: true });
  mq.addEventListener('change', () => {
    measure();
    request();
  });
  window.addEventListener('resize', () => {
    measure();
    request();
  });
  new ResizeObserver(() => {
    measure();
    request();
  }).observe(main);
  document.fonts?.ready.then(() => {
    measure();
    request();
  });
}
