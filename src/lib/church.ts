import type { Tradition } from './traditions';

/** The visitor's Church, remembered in this browser only, like the choice in the app's onboarding. */
const KEY = 'agape-church';
const VALID: Tradition[] = ['EASTERN_ORTHODOX', 'ORIENTAL_ORTHODOX', 'CATHOLIC'];

export function getChurch(): Tradition {
  try {
    const v = localStorage.getItem(KEY) as Tradition | null;
    if (v && VALID.includes(v)) return v;
  } catch (e) {}
  return 'EASTERN_ORTHODOX';
}

export function setChurch(t: Tradition) {
  if (!VALID.includes(t)) return;
  try {
    localStorage.setItem(KEY, t);
  } catch (e) {}
  window.dispatchEvent(new CustomEvent('agape:church', { detail: t }));
}

/** Calls [fn] now and whenever the visitor picks another Church. */
export function onChurch(fn: (t: Tradition) => void) {
  fn(getChurch());
  window.addEventListener('agape:church', (e) => fn((e as CustomEvent).detail as Tradition));
}

/**
 * Wires a row of church filter chips ([data-filter-chip]) to the items in [scope] carrying data-traditions.
 * "Alle" (value ALL) shows everything. The chips start on the visitor's Church.
 */
export function wireFilter(scope: ParentNode = document) {
  const chips = Array.from(scope.querySelectorAll<HTMLButtonElement>('[data-filter-chip]'));
  if (!chips.length) return;
  const items = Array.from(scope.querySelectorAll<HTMLElement>('[data-traditions]'));
  const counter = scope.querySelector<HTMLElement>('[data-filter-count]');
  const apply = (value: string) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filterChip === value)));
    let shown = 0;
    items.forEach((el) => {
      const ok = value === 'ALL' || (el.dataset.traditions ?? '').split(' ').includes(value);
      el.hidden = !ok;
      if (ok) shown++;
    });
    if (counter) counter.textContent = String(shown);
  };
  chips.forEach((c) => c.addEventListener('click', () => {
    const v = c.dataset.filterChip!;
    apply(v);
    if (v !== 'ALL') setChurch(v as Tradition);
  }));
  onChurch((t) => apply(t));
}
