/**
 * Root-relative URLs for code that runs in the browser. On the real site the root is "/"; a static copy of the site
 * opened from files (a preview) sets <meta name="agape-root"> to its own relative root.
 */
const meta = (name: string) => document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)?.content;
export const asset = (path: string) => (meta('agape-root') ?? '/') + path.replace(/^\//, '');
export const page = (path: string) => asset(path) + (meta('agape-files') && path.endsWith('/') ? 'index.html' : '');
/** Like page(), for a path that may carry a #fragment. */
export const link = (path: string) => { const [p, hash] = path.split('#'); return page(p) + (hash ? `#${hash}` : ''); };
