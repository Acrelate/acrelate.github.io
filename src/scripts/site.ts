const root = document.documentElement;
const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menu = document.querySelector<HTMLElement>('[data-menu]');

function setMenu(open: boolean) {
  root.toggleAttribute('data-menu-open', open);
  toggle?.setAttribute('aria-expanded', String(open));
  const label = toggle?.querySelector('span');
  if (label && toggle) label.textContent = (open ? toggle.dataset.close : toggle.dataset.open) ?? '';
}

toggle?.addEventListener('click', () => {
  setMenu(toggle.getAttribute('aria-expanded') !== 'true');
});
menu?.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && root.hasAttribute('data-menu-open')) {
    setMenu(false);
    toggle?.focus();
  }
});
matchMedia('(min-width: 768px)').addEventListener('change', (event) => {
  if (event.matches) setMenu(false);
});

function updateHeader() {
  root.toggleAttribute('data-scrolled', window.scrollY > 16);
}
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('pageshow', () => setMenu(false));
updateHeader();

// Load GSAP + ScrollTrigger motion choreography on demand when reduced-motion is off.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let motionLoaded = false;
function loadMotion() {
  if (motionLoaded || reducedMotion.matches) return;
  motionLoaded = true;
  import('./motion').then(({ initMotion }) => initMotion()).catch(() => {});
}
loadMotion();
reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches) loadMotion();
});

const filter = document.querySelector<HTMLElement>('[data-filter]');
const empty = document.querySelector<HTMLElement>('[data-empty]');
if (filter && empty) {
  const projects = document.querySelectorAll<HTMLElement>('[data-project]');
  const buttons = filter.querySelectorAll<HTMLButtonElement>('button[data-filter-value], button[data-trait]');
  const countEl = document.querySelector<HTMLElement>('[data-filter-count]');
  filter.hidden = false;
  buttons.forEach((button) => button.addEventListener('click', () => {
    const key = button.dataset.filterValue ?? button.dataset.trait ?? 'all';
    buttons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
    let visible = 0;
    projects.forEach((project) => {
      const tokens = [
        ...(project.dataset.traits?.split(' ') ?? []),
        ...(project.dataset.category ? [`cat:${project.dataset.category}`] : []),
      ].filter(Boolean);
      project.hidden = key !== 'all' && !tokens.includes(key);
      if (!project.hidden) visible++;
    });
    empty.hidden = visible !== 0;
    if (countEl) countEl.textContent = String(visible);
  }));
}
