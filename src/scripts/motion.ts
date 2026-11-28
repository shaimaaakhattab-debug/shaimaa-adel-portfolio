// Diagram motion. Packets, pulses and span bars are CSS animations that only run under .motion-ready.
// This script confirms motion is allowed, pauses offscreen diagrams, and wires the pause toggle.
export {};
const root = document.documentElement;
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
const svgs = Array.from(document.querySelectorAll<SVGSVGElement>('svg[data-animated]'));
const toggle = document.querySelector<HTMLButtonElement>('[data-motion-toggle]');

const allowed = () => !mq.matches && root.getAttribute('data-motion') !== 'off';
const onscreen = new Set<SVGSVGElement>();

function applyPause() {
  svgs.forEach((svg) => svg.classList.toggle('is-paused', document.hidden || !onscreen.has(svg)));
}

function sync() {
  const off = !allowed();
  root.classList.toggle('motion-ready', !off);
  if (toggle) {
    toggle.setAttribute('aria-pressed', String(root.getAttribute('data-motion') === 'off'));
    toggle.setAttribute('aria-label', root.getAttribute('data-motion') === 'off' ? 'Play animation' : 'Pause animation');
    toggle.dataset.state = root.getAttribute('data-motion') === 'off' ? 'off' : 'on';
  }
}

if (toggle && !mq.matches) toggle.hidden = false;
toggle?.addEventListener('click', () => {
  const next = root.getAttribute('data-motion') === 'off' ? 'on' : 'off';
  root.setAttribute('data-motion', next);
  try {
    localStorage.setItem('motion', next);
  } catch {
    /* storage unavailable */
  }
  if (next === 'on') {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  }
  sync();
});
mq.addEventListener('change', sync);

if (svgs.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const svg = e.target as SVGSVGElement;
      if (e.isIntersecting) {
        onscreen.add(svg);
        if (allowed()) svg.classList.add('drawn');
      } else onscreen.delete(svg);
    }
    applyPause();
  });
  svgs.forEach((s) => io.observe(s));
} else {
  svgs.forEach((s) => onscreen.add(s));
}
document.addEventListener('visibilitychange', applyPause);
applyPause();

// Subtle pointer parallax (fine pointers only, at most 8px).
const par = document.querySelector<HTMLElement>('[data-parallax]');
if (par && window.matchMedia('(pointer: fine)').matches) {
  par.addEventListener('pointermove', (e) => {
    if (!allowed()) return;
    const r = par.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 16;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 16;
    par.style.setProperty('--px', `${x.toFixed(1)}px`);
    par.style.setProperty('--py', `${y.toFixed(1)}px`);
  });
  par.addEventListener('pointerleave', () => {
    par.style.setProperty('--px', '0px');
    par.style.setProperty('--py', '0px');
  });
}

sync();
