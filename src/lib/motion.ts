/**
 * The movement on the site, with GSAP. It is loaded after the page and only where movement is welcome (Layout.astro), so
 * without it, or with "Rustig beeld", every page simply stands there finished.
 */
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger, SplitText);

const all = <T extends Element = HTMLElement>(q: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(q));
/** Parts that belong to another Church are hidden: they have no size to draw. */
const shown = (el: Element) => el.getClientRects().length > 0;
const once = (trigger: Element, start = 'top 80%') => ({ trigger, start, once: true });

/** A church is drawn line by line, then gets its colour, and at last the light goes on behind the windows. */
function drawChurches() {
  all<SVGElement>('[data-church-drawing]').filter(shown).forEach((svg) => {
    const walls = all('.church-mass, .church-roof, .church-door', svg), glass = all('.church-glass', svg);
    gsap.timeline({ scrollTrigger: once(svg) })
      .from([...walls, ...glass, ...all('.church-line', svg)], { drawSVG: 0, duration: 1.3, ease: 'power1.inOut', stagger: { amount: 1.1 } })
      .from(walls, { fillOpacity: 0, duration: 0.8, stagger: { amount: 0.5 } }, 1.2)
      .from(all('.church-cross', svg), { opacity: 0, duration: 0.6, stagger: 0.12 }, 1.7)
      .from(glass, { fillOpacity: 0, duration: 0.35, stagger: { amount: 0.8, from: 'random' } }, 2);
  });
}

function drawCrosses() {
  all<SVGElement>('.ornate').filter(shown).forEach((svg) => {
    gsap.timeline({ scrollTrigger: once(svg, 'top 90%'), defaults: { ease: 'power2.inOut' } })
      .from(all('.ornate-edge', svg), { drawSVG: 0, fillOpacity: 0, duration: 1.1, stagger: 0.08 })
      .from(all('.ornate-enamel', svg), { opacity: 0, duration: 0.7 }, 0.8)
      .from(all('.ornate-ring, .ornate-rays', svg), { drawSVG: 0, duration: 1, stagger: 0.1 }, 0.7)
      .from(all('.ornate-text', svg), { opacity: 0, duration: 0.6, stagger: 0.1 }, 1.1);
  });
}

/** The great headings rise line by line. SplitText keeps the whole sentence for screen readers. */
function headings() {
  all('h2.display').filter(shown).forEach((h) => {
    SplitText.create(h, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 1, ease: 'power3.out', stagger: 0.12, scrollTrigger: once(h, 'top 88%') }),
    });
  });
}

function numbers() {
  all('[data-count]').forEach((el) => {
    const end = Number(el.textContent!.replace(/\./g, '')), n = { v: 0 };
    gsap.to(n, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: once(el, 'top 90%'), onUpdate: () => { el.textContent = Math.round(n.v).toLocaleString('nl-NL'); } });
  });
}

/** The CSS transition of a button or card would fight with GSAP and leave it invisible, so it waits until GSAP is done. */
const REST = 'opacity,transform,transition';
const still = (els: Element[]) => { gsap.set(els, { transition: 'none' }); return els; };

function prayerClock() {
  const clock = all('.clock').find(shown);
  if (!clock) return;
  gsap.timeline({ scrollTrigger: once(clock, 'top 75%') })
    .from(all('[data-ring]', clock), { opacity: 0, duration: 0.4, stagger: 0.05 })
    .from(all('.clock-dot', clock), { opacity: 0, duration: 0.4, stagger: 0.06 }, 0.5)
    .from(all('[data-sun-in]', clock), { rotation: -200, svgOrigin: '250 250', duration: 2.2, ease: 'power2.inOut' }, 0)
    .from(still(all('.clock-center > *', clock)), { opacity: 0, y: 12, duration: 0.6, stagger: 0.1, clearProps: REST }, 1);
}

/** Things that move along with the scroll. */
function alongTheScroll() {
  const scrub = (trigger: Element, start: string, end: string) => ({ trigger, start, end, scrub: 0.6 });
  all('[data-door-img]').forEach((img) => gsap.to(img, { scale: 1.16, yPercent: 3, ease: 'none', scrollTrigger: scrub(img.closest('.hero')!, 'top top', 'bottom top') }));
  all('.tile > img').forEach((img) => gsap.fromTo(img, { objectPosition: '50% 15%' }, { objectPosition: '50% 85%', ease: 'none', scrollTrigger: scrub(img, 'top bottom', 'bottom top') }));
  all('.century-list').forEach((list) => gsap.fromTo(list, { '--done': 0 }, { '--done': 1, ease: 'none', scrollTrigger: scrub(list, 'top 60%', 'bottom 60%') }));

  const sky = document.querySelector('[data-skyline]')!;
  // The page is at its end when the footer is in view: everything is in its place a little before that.
  const t = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: scrub(sky, 'top bottom', 'bottom 75%') });
  t.from('[data-sun-glow]', { y: -110 }, 0).from('[data-hill="far"]', { y: 70 }, 0).from('[data-hill="mid"]', { y: 45 }, 0).from('.skyline-church', { y: 26, stagger: 0.04 }, 0);
  gsap.from(all('.church-glass, .church-door', sky), { fill: '#3A1C20', duration: 0.5, stagger: { amount: 2.2, from: 'random' }, scrollTrigger: once(sky, 'top 45%') });
}

function cards() {
  all('[data-stagger]').forEach((box) => gsap.from(still(Array.from(box.children)), { opacity: 0, y: 28, duration: 0.7, ease: 'power2.out', stagger: { amount: 0.5 }, clearProps: REST, scrollTrigger: once(box, 'top 85%') }));
  all('.arcs > svg').forEach((svg) => gsap.from(all('path', svg), { drawSVG: 0, duration: 1.8, ease: 'power2.inOut', stagger: { amount: 1.2, from: 'random' }, scrollTrigger: once(svg, 'top 75%') }));
  ScrollTrigger.batch('.tl-mark', { start: 'top 85%', once: true, onEnter: (els) => gsap.from(still(els), { scale: 0.3, opacity: 0, duration: 0.5, ease: 'back.out(2)', stagger: { amount: 0.4 }, clearProps: REST }) });
}

export function start() {
  const ctx = gsap.context(() => [drawChurches, drawCrosses, headings, numbers, prayerClock, alongTheScroll, cards].forEach((f) => f()));
  // Another Church or filter changes the height of the page.
  const refresh = () => requestAnimationFrame(() => ScrollTrigger.refresh());
  addEventListener('agape:church', refresh);
  document.addEventListener('click', (e) => { if ((e.target as Element).closest('.chip, summary')) refresh(); });
  // "Rustig beeld" halfway a visit: put everything back at rest.
  new MutationObserver(() => { if (document.documentElement.dataset.motion === 'off') ctx.revert(); }).observe(document.documentElement, { attributeFilter: ['data-motion'] });
}
