// Language switcher: remember an explicit choice only, and keep the visitor on the same section.
// There is deliberately no automatic redirect and no suggestion notice.
const hasSections = Boolean(document.getElementById('about'));
const current = () => document.querySelector('[data-nav-link][aria-current="true"]')?.getAttribute('href')?.split('#')[1] ?? '';

// Moving focus into the sticky header used to scroll the page (`scroll-padding-top` made the browser treat the
// header as covered; global.css now cancels that for header controls), and the scrollspy then marked the section
// above. As a backstop, keep the section the visitor was reading when focus entered the header, and use it for the switch.
const header = document.querySelector<HTMLElement>('[data-site-header]');
let held: string | null = null;
if (header) {
  header.addEventListener('focusin', (e) => {
    if (!header.contains(e.relatedTarget as Node | null)) held = current();
  });
  header.addEventListener('focusout', (e) => {
    if (!header.contains(e.relatedTarget as Node | null)) held = null;
  });
  // A section link in the header moves the reader to that section.
  header.addEventListener('click', (e) => {
    const id = (e.target as Element).closest?.('[data-nav-link]')?.getAttribute('href')?.split('#')[1];
    if (id) held = id;
  });
}
// Scrolling on purpose (wheel, touch, keyboard) while focus is in the header: follow the scrollspy again.
const release = () => {
  held = null;
};
window.addEventListener('wheel', release, { passive: true });
window.addEventListener('touchmove', release, { passive: true });
window.addEventListener('keydown', (e) => {
  if (e.key === ' ' && (e.target as Element | null)?.closest?.('button')) return; // Space activates a button
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) release();
});

document.querySelectorAll<HTMLAnchorElement>('[data-lang-switch]').forEach((a) => {
  a.addEventListener('click', () => {
    try {
      localStorage.setItem('lang', a.dataset.langSwitch ?? '');
    } catch {
      // Storage can be blocked; the link still works.
    }
    // The scrollspy marks the current section link. The hero has none, so the hash is dropped there.
    // Pages without sections (case studies) keep whatever hash they already have.
    const section = held ?? current();
    const hash = hasSections ? (section ? `#${section}` : '') : location.hash;
    a.setAttribute('href', (a.getAttribute('href') ?? '/').split('#')[0] + hash);
  });
});
