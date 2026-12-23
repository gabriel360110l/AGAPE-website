/** Opens and closes the panels of the site: any [data-open="name"] opens <dialog data-dialog="name">. */
const get = (name: string) => document.querySelector<HTMLDialogElement>(`[data-dialog="${name}"]`);
export const closeAll = () => document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((d) => d.close());

export function openDialog(name: string) {
  const d = get(name);
  if (!d || d.open) return;
  closeAll();
  d.showModal();
  d.dispatchEvent(new Event('agape:open'));
}

export function wireDialogs() {
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const opener = target.closest<HTMLElement>('[data-open]');
    if (opener && get(opener.dataset.open!)) { e.preventDefault(); openDialog(opener.dataset.open!); return; }
    if (target.closest('[data-close]')) target.closest('dialog')?.close();
    // A click on the backdrop lands on the dialog element itself.
    else if (target instanceof HTMLDialogElement) target.close();
  });
  document.addEventListener('keydown', (e) => {
    const typing = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable]');
    if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); openDialog('search'); }
  });
}
