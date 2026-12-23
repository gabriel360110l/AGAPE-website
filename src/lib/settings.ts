/**
 * The visitor's reading settings, kept in this browser only. Each one is a data attribute on <html> that global.css
 * reads; the small inline script in Layout.astro sets them before the first paint, from the same keys.
 */
export const DEFAULTS = { theme: 'auto', text: 'm', font: 'serif', motion: 'on', parallel: '0' };
export type Setting = keyof typeof DEFAULTS;

export function getSetting(k: Setting): string {
  try { return localStorage.getItem(`agape-${k}`) ?? DEFAULTS[k]; } catch (e) { return document.documentElement.dataset[k] ?? DEFAULTS[k]; }
}

export function setSetting(k: Setting, value: string) {
  const root = document.documentElement;
  const isDefault = value === DEFAULTS[k];
  if (isDefault) delete root.dataset[k]; else root.dataset[k] = value;
  try { isDefault ? localStorage.removeItem(`agape-${k}`) : localStorage.setItem(`agape-${k}`, value); } catch (e) {}
  window.dispatchEvent(new CustomEvent('agape:setting', { detail: k }));
}

/** Calls [fn] now and whenever setting [k] changes. */
export function onSetting(k: Setting, fn: (value: string) => void) {
  fn(getSetting(k));
  window.addEventListener('agape:setting', (e) => { if ((e as CustomEvent).detail === k) fn(getSetting(k)); });
}
