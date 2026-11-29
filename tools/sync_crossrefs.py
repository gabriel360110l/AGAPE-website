#!/usr/bin/env python3
"""Writes the cross references of the AGAPE app for the page /bijbel/verwijzingen/.

The app's Bible database holds the OpenBible.info cross references (CC BY, only the links with 10 votes or more) and
the Statenvertaling. This script writes, into public/data/xref/:

    index.json          the 66 books with the verse count of each chapter, every link between two chapters
                        (for the arc diagram), and the verses with the most links
    <BOOK>.<ch>.json    one chapter: the Statenvertaling text and, per verse, its references

OpenBible numbers verses like the English Bibles (KJV/ESV). The Statenvertaling counts the titles of the psalms as
verses and starts some chapters a verse earlier or later. `to_sv` moves every reference to the verse as the
Statenvertaling numbers it, so the text shown is the text referred to.

Usage, from the website root:

    python3 -I tools/sync_crossrefs.py ../AGAPE-Android3
"""
import json
import sqlite3
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "data" / "xref"


def write(path: Path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def make_mapper(db):
    """English (KJV) chapter and verse to Statenvertaling chapter and verse."""
    counts = lambda tr: {
        (b, c): n
        for b, c, n in db.execute("SELECT book, chapter, COUNT(*) FROM verses WHERE translation=? GROUP BY book, chapter", (tr,))
    }
    sv, web = counts("sv"), counts("web")
    # Psalms whose title is verse 1 (or 1 and 2) in the Statenvertaling: every verse moves by that many.
    psalm_shift = {c: sv[("PSA", c)] - web[("PSA", c)] for (b, c) in sv if b == "PSA" and sv[(b, c)] != web.get((b, c))}

    def to_sv(book, c, v):
        if book == "PSA":
            return c, v + psalm_shift.get(c, 0)
        rules = {
            "EXO": lambda: (5, 24) if (c, v) == (6, 1) else (6, v - 1) if c == 6 else None,
            "1SA": lambda: (24, 1) if (c, v) == (23, 29) else (24, v + 1) if c == 24 else None,
            "1KI": lambda: (22, v + 1) if c == 22 and v >= 44 else None,
            "NEH": lambda: (8, v + 1) if c == 8 else None,
            "JOB": lambda: (
                (39, v - 38) if c == 38 and v >= 39 else
                (39, v + 3) if c == 39 else
                (39, v + 33) if c == 40 and v <= 5 else
                (40, v - 5) if c == 40 else
                (40, v + 19) if c == 41 and v <= 9 else
                (41, v - 9) if c == 41 else None
            ),
            "ECC": lambda: (4, 17) if (c, v) == (5, 1) else (5, v - 1) if c == 5 else None,
            "ISA": lambda: (8, 23) if (c, v) == (9, 1) else (9, v - 1) if c == 9 else None,
            "DAN": lambda: (6, 1) if (c, v) == (5, 31) else (6, v + 1) if c == 6 else None,
            "HOS": lambda: (
                (1, 12) if (c, v) == (2, 1) else
                (2, v - 1) if c == 2 else
                (12, 1) if (c, v) == (11, 12) else
                (12, v + 1) if c == 12 else
                (14, 1) if (c, v) == (13, 16) else
                (14, v + 1) if c == 14 else None
            ),
            "MIC": lambda: (4, 14) if (c, v) == (5, 1) else (5, v - 1) if c == 5 else None,
            "JHN": lambda: (1, v + 1) if c == 1 and v >= 39 else None,
            "ACT": lambda: (19, 40) if (c, v) == (19, 41) else None,
            "2CO": lambda: (13, v - 1) if c == 13 and v >= 13 else None,
        }
        rule = rules.get(book)
        return (rule and rule()) or (c, v)

    return to_sv


def main(app: Path):
    db = sqlite3.connect(app / "app" / "src" / "main" / "assets" / "bible" / "bible.db")
    names = {b["id"]: b["name"] for b in json.loads((ROOT / "src" / "data" / "books.json").read_text(encoding="utf-8"))}
    order = [b["id"] for b in sorted(json.loads((ROOT / "src" / "data" / "books.json").read_text(encoding="utf-8")), key=lambda b: b["order"])]
    with_refs = {b for (b,) in db.execute("SELECT DISTINCT book FROM cross_refs")}
    books = [b for b in order if b in with_refs]
    index = {b: i for i, b in enumerate(books)}
    to_sv = make_mapper(db)

    text = defaultdict(dict)  # (book, chapter) -> {verse: text}
    for b, c, v, t in db.execute("SELECT book, chapter, verse, text FROM verses WHERE translation='sv'"):
        if b in index:
            text[(b, c)][v] = t

    refs = defaultdict(list)  # (book, chapter, verse), Statenvertaling numbering -> [[book index, c, v, v end, votes]]
    missing = 0
    for b, c, v, tb, tc, tv, te, votes in db.execute(
        "SELECT book, chapter, verse, to_book, to_chapter, to_verse, to_verse_end, votes FROM cross_refs ORDER BY votes DESC"
    ):
        c, v = to_sv(b, c, v)
        tc2, tv2 = to_sv(tb, tc, tv)
        _, te2 = to_sv(tb, tc, te)
        if te2 < tv2 or (te2 != tv2 and to_sv(tb, tc, te)[0] != tc2):
            te2 = tv2
        if v not in text[(b, c)] or tv2 not in text[(tb, tc2)]:
            missing += 1
            continue
        refs[(b, c, v)].append([index[tb], tc2, tv2, te2, votes])

    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.json"):
        old.unlink()

    chapter_ids = {}
    meta = []
    for b in books:
        chapters = sorted(c for (bb, c) in text if bb == b)
        verse_counts = [max(text[(b, c)]) for c in chapters]
        meta.append({"id": b, "name": names.get(b, b), "chapters": verse_counts})
        for c in chapters:
            chapter_ids[(b, c)] = len(chapter_ids)
            n = max(text[(b, c)])
            write(OUT / f"{b}.{c}.json", {
                "v": [text[(b, c)].get(v, "") for v in range(1, n + 1)],
                "r": {str(v): refs[(b, c, v)] for v in range(1, n + 1) if refs[(b, c, v)]},
            })

    # Links between chapters, both directions counted once, for the arc diagram.
    pairs = Counter()
    per_chapter = Counter()
    for (b, c, v), lst in refs.items():
        a = chapter_ids[(b, c)]
        per_chapter[a] += len(lst)
        for r in lst:
            z = chapter_ids[(books[r[0]], r[1])]
            if a != z:
                pairs[(min(a, z), max(a, z))] += 1
    arcs = []
    for (a, z), n in sorted(pairs.items()):
        arcs += [a, z, n]
    top = sorted(refs.items(), key=lambda kv: -len(kv[1]))[:12]
    write(OUT / "index.json", {
        "books": meta,
        "refs": [per_chapter[i] for i in range(len(chapter_ids))],
        "arcs": arcs,
        "top": [[index[b], c, v, len(lst)] for (b, c, v), lst in top],
        "total": sum(len(l) for l in refs.values()),
    })
    total = sum(len(l) for l in refs.values())
    print(f"{len(books)} books, {len(chapter_ids)} chapters, {total} references, {len(pairs)} chapter links, {missing} skipped")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(Path(sys.argv[1]))
