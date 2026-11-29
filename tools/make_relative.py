#!/usr/bin/env python3
"""Rewrites the built site (dist/) so it works from any folder, not only from the root of a domain.

The pages link with absolute paths ("/gebed/"). A site published under a sub-path, such as GitHub Pages at
https://<user>.github.io/AGAPE-website/, needs relative links instead. This rewrites every href and src in the HTML to
a path relative to that page, adds "index.html" to folder links, and tells the browser code its root
(<meta name="agape-root">, read by src/lib/url.ts).

Usage, after `npm run build`:

    python3 -I tools/make_relative.py dist
"""
import os
import re
import sys

ATTR = re.compile(r'(href|src|action)="/([^"/][^"]*|)"')
CSS_URL = re.compile(r"""url\((["']?)/(?!/)""")


def rewrite(site: str):
    pages = 0
    for folder, _, files in os.walk(site):
        rel = os.path.relpath(folder, site)
        depth = 0 if rel == "." else rel.count(os.sep) + 1
        prefix = "../" * depth or "./"
        for name in files:
            if name.endswith(".css"):
                # Stylesheets (the self-hosted fonts) point at /_astro/…: make that relative to the stylesheet.
                path = os.path.join(folder, name)
                with open(path, encoding="utf-8") as f:
                    css = f.read()
                with open(path, "w", encoding="utf-8") as f:
                    f.write(CSS_URL.sub(lambda m: f"url({m.group(1)}{prefix}", css))
                continue
            if not name.endswith(".html"):
                continue
            path = os.path.join(folder, name)
            with open(path, encoding="utf-8") as f:
                html = f.read()

            def fix(m):
                target, _, fragment = m.group(2).partition("#")
                if target == "" or target.endswith("/"):
                    target += "index.html"
                return f'{m.group(1)}="{prefix}{target}' + (f"#{fragment}" if fragment else "") + '"'

            html = ATTR.sub(fix, html)
            html = CSS_URL.sub(lambda m: f"url({m.group(1)}{prefix}", html)
            html = html.replace(
                "<head>", f'<head><meta name="agape-root" content="{prefix}"><meta name="agape-files" content="1">', 1
            )
            with open(path, "w", encoding="utf-8") as f:
                f.write(html)
            pages += 1
    open(os.path.join(site, ".nojekyll"), "w").close()
    print(f"{pages} pages made relative in {site}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    rewrite(sys.argv[1])
