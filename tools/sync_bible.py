#!/usr/bin/env python3
"""Writes the Bible text and the chapter explanations of the AGAPE app for the reader at /bijbel/<BOEK>/<hoofdstuk>/.

    src/data/bible/<BOOK>.json   per chapter: the Statenvertaling and World English Bible text side by side, and the
                                 Dutch explanation from the app (summary, meaning, the Fathers, patterns, liturgy)
    public/data/search-sv.json   every Statenvertaling verse, for the search page (read in the browser)

Usage, from the website root:

    python3 -I tools/sync_bible.py ../AGAPE-Android3
"""
import json
import sqlite3
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "data" / "bible"
FIELDS = ["title", "shortSummary", "longSummary", "summary", "meaning", "fathers", "patterns", "themes", "liturgy"]


def nl(obj):
    """Recursively replaces every {en, nl} pair with its Dutch text (English when there is no Dutch)."""
    if isinstance(obj, dict):
        if obj and set(obj) <= {"en", "nl"}:
            return nl(obj.get("nl") or obj.get("en"))
        return {k: nl(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [nl(v) for v in obj]
    return obj


def main(app: Path):
    assets = app / "app" / "src" / "main" / "assets"
    db = sqlite3.connect(assets / "bible" / "bible.db")
    text = defaultdict(dict)  # (book, chapter) -> verse -> {sv, web}
    for tr, b, c, v, t in db.execute("SELECT translation, book, chapter, verse, text FROM verses ORDER BY verse"):
        text[(b, c)].setdefault(v, {})[tr] = t

    books = json.loads((ROOT / "src" / "data" / "books.json").read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    search = []
    for book in books:
        b = book["id"]
        notes_file = assets / "content" / "commentary" / f"{b}.json"
        notes = {c["chapter"]: c for c in json.loads(notes_file.read_text(encoding="utf-8"))["chapters"]} if notes_file.exists() else {}
        chapters = []
        for c in sorted({c for (bb, c) in text if bb == b}):
            verses = [[v, t.get("sv", ""), t.get("web", "")] for v, t in sorted(text[(b, c)].items())]
            note = nl({k: notes.get(c, {}).get(k) for k in FIELDS if notes.get(c, {}).get(k)})
            chapters.append({"n": c, "verses": verses, **note})
            search += [[b, c, v, sv] for v, sv, _ in verses if sv]
        if not chapters:
            print(f"{b}: no text in the app, skipped")
            continue
        (OUT / f"{b}.json").write_text(json.dumps({"id": b, "chapters": chapters}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (ROOT / "public" / "data" / "search-sv.json").write_text(json.dumps(search, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(list(OUT.glob('*.json')))} books, {len(search)} verses")


if __name__ == "__main__":
    main(Path(sys.argv[1] if len(sys.argv) > 1 else "../AGAPE-Android3"))
