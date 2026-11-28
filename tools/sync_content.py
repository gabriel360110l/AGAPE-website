#!/usr/bin/env python3
"""Copies the content of the AGAPE app into the website.

The Android repository is the single source of truth for AGAPE's content (the iOS app copies it the same way).
This script reads its assets and writes the Dutch parts the website needs:

    src/data/*.json          books, church, councils, plans, prayers, saints, verses of the day
    src/data/legal/*.md      privacy policy and terms
    public/data/day-*.json   the saints and feasts per day, read in the browser for "Vandaag"
    public/icons/            the saint and feast icons (public domain / CC0, Wikimedia Commons)
    public/backgrounds/      a few of the app's backgrounds

Usage, from the website root:

    python3 -I tools/sync_content.py ../AGAPE-Android3
"""
import json
import re
import shutil
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data"
PUBLIC = ROOT / "public"

BACKGROUNDS = [
    "photo_gaspare_fossati_louis_haghe_vue_g_n_rale.jpg",
    "photo_byzantine_mosaics_years_817_824_santa_pr.jpg",
    "photo_chora_church_constantinople_6.jpg",
    "photo_russian_orthodox_iconostasis_deventer.jpg",
    "photo_st_marys_cathedral_nave_edinburgh.jpg",
    "art_candles.jpg",
    "art_dome.jpg",
    "art_sanctuary.jpg",
    "sunrise_galilee.jpg",
    "cloister_toledo.jpg",
    "sunrise_mountains_babia.jpg",
]


def nl(value):
    """The Dutch text of a {en, nl} value, falling back to English."""
    if isinstance(value, dict) and ("nl" in value or "en" in value):
        return value.get("nl") or value.get("en")
    return value


def dutch(obj):
    """Recursively replaces every {en, nl} pair with its Dutch text."""
    if isinstance(obj, dict):
        if set(obj.keys()) <= {"en", "nl"} and obj:
            return dutch(nl(obj))
        return {k: dutch(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [dutch(v) for v in obj]
    return obj


def ordinal_eeuw(obj):
    """Dutch centuries: "7th century" in the app's church.json (a plain string, no nl) becomes "7e eeuw"."""
    if isinstance(obj, str):
        return re.sub(r"\b(\d+)(?:st|nd|rd|th) century\b", r"\1e eeuw", obj)
    if isinstance(obj, dict):
        return {k: ordinal_eeuw(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [ordinal_eeuw(v) for v in obj]
    return obj


def write(path: Path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"  {path.relative_to(ROOT)}  {path.stat().st_size // 1024} KB")


class Bible:
    """Reads passages from the app's Bible database: Statenvertaling (sv) for Dutch."""

    REF = re.compile(r"^([1-4]?[A-Z0-9]{2,3})\s+(\d+)(?::(\d+))?(?:-(?:(\d+):)?(\d+))?$")

    def __init__(self, db: Path, books):
        self.db = sqlite3.connect(db)
        self.names = {b["id"]: nl(b["name"]) for b in books}

    def parse(self, ref: str):
        m = self.REF.match(ref.strip())
        if not m:
            raise ValueError(f"Unreadable reference: {ref}")
        book, c1, v1, c2, v2 = m.groups()
        c1 = int(c1)
        if v1 is None:  # whole chapter
            return book, c1, None, c1, None
        v1 = int(v1)
        if v2 is None:
            return book, c1, v1, c1, v1
        return book, c1, v1, int(c2) if c2 else c1, int(v2)

    def label(self, ref: str) -> str:
        book, c1, v1, c2, v2 = self.parse(ref)
        name = self.names.get(book, book)
        if v1 is None:
            return f"{name} {c1}"
        if (c1, v1) == (c2, v2):
            return f"{name} {c1}:{v1}"
        if c1 == c2:
            return f"{name} {c1}:{v1}-{v2}"
        return f"{name} {c1}:{v1}-{c2}:{v2}"

    def verses(self, ref: str, translation="sv"):
        book, c1, v1, c2, v2 = self.parse(ref)
        rows = self.db.execute(
            "SELECT chapter, verse, text FROM verses WHERE translation=? AND book=? AND chapter BETWEEN ? AND ? "
            "ORDER BY chapter, verse",
            (translation, book, c1, c2),
        ).fetchall()
        out = []
        for ch, v, text in rows:
            if v1 is not None and (ch, v) < (c1, v1):
                continue
            if v2 is not None and (ch, v) > (c2, v2):
                continue
            out.append({"c": ch, "v": v, "t": text})
        return out


def main(app: Path):
    assets = app / "app" / "src" / "main" / "assets"
    content = assets / "content"
    if not content.is_dir():
        sys.exit(f"Not an AGAPE-Android3 checkout: {app}")

    def load(name):
        return json.loads((content / name).read_text(encoding="utf-8"))

    print("Content from", app)
    books_raw = load("books.json")
    bible = Bible(assets / "bible" / "bible.db", books_raw)

    # Books of the Bible per canon.
    books = [
        {
            "id": b["id"],
            "order": b["order"],
            "testament": b["testament"],
            "deutero": b.get("deuterocanonical", False),
            "traditions": b["traditions"],
            "name": nl(b["name"]),
            "intro": nl(b.get("intro")),
            "chapters": nl(b.get("chapters")),
        }
        for b in books_raw
    ]
    write(DATA / "books.json", books)

    # The Church section: history, tradition and guide articles, Fathers and leaders.
    write(DATA / "church.json", ordinal_eeuw(dutch(load("church.json"))))

    # Councils, with their texts and canons where the app has them.
    texts = load("council_texts.json")
    councils = []
    for c in load("councils.json"):
        d = dutch({k: v for k, v in c.items() if k != "quiz"})
        d["passageLabels"] = [bible.label(p) for p in c.get("passages", [])]
        t = texts.get(c["id"])
        if t:
            d["documents"] = [
                {"title": doc.get("titleNl") or doc.get("title"), "paragraphs": doc.get("paragraphsNl") or doc.get("paragraphs")}
                for doc in t.get("documents", [])
            ]
            d["canonTexts"] = [{"number": k["number"], "text": k.get("textNl") or k["text"]} for k in t.get("canons", [])]
            d["textSource"] = t.get("source")
            d["provisional"] = bool(t.get("provisional"))
        d["quizCount"] = len(c.get("quiz", []))
        councils.append(d)
    write(DATA / "councils.json", councils)

    # Reading plans, with readable labels for the fixed days.
    plans = dutch(load("plans.json"))
    for p in plans:
        for day in p["generator"].get("fixedDays", []) or []:
            day["labels"] = [bible.label(r) for r in day["readings"]]
    write(DATA / "plans.json", plans)

    # Prayers: the loose prayers, and the three prayer books with every hour, Scripture written out.
    extra = dutch(load("prayers_extra.json"))
    write(DATA / "prayers_extra.json", extra)
    prayer_by_id = {p["id"]: p for p in extra}
    for key, file in (("eo", "prayers_eo.json"), ("oo", "prayers_oo.json"), ("ca", "prayers_ca.json")):
        book = dutch(load(file))
        for hour in book["hours"] + book["extras"]:
            for s in hour["sections"]:
                if s["kind"] == "scripture":
                    s["label"] = bible.label(s["ref"])
                    s["verses"] = bible.verses(s["ref"])
                elif s["kind"] == "prayer" and s.get("prayerId") in prayer_by_id:
                    p = prayer_by_id[s["prayerId"]]
                    s["title"], s["body"] = p["title"], p["body"]
        write(DATA / f"prayers_{key}.json", book)

    # Saints: the lives in the app's saint section.
    icon_list = load("icons.json")

    def icon_for(name, fallbacks=(False,)):
        """ContentRepository.iconFor; for a saint's own page only an icon of its own (no general icon)."""
        for fallback in fallbacks:
            for i in icon_list:
                if bool(i.get("fallback")) == fallback and any(re.search(p, name, re.I) for p in i["match"]):
                    return Path(i["file"]).name
        return ""

    saints = []
    for s in load("saints.json")["saints"]:
        d = dutch(s)
        d["icon"] = icon_for(s["name"]["en"], (False, True) if s["id"] == "theotokos" else (False,))
        saints.append(d)
    write(DATA / "saints.json", saints)

    # Verses of the day, written out in the Statenvertaling.
    vod = load("verse_of_day.json")
    def verse(ref):
        return {"ref": ref, "label": bible.label(ref), "text": " ".join(v["t"] for v in bible.verses(ref))}
    write(DATA / "verse_of_day.json", {k: [verse(r) for r in v] for k, v in vod.items()})

    # Verse notes for the verses of the day (the explanation the app shows in the verse sheet).
    notes = load("verse_notes.json")
    vod_notes = {}
    for refs in vod.values():
        for r in refs:
            book, c1, v1, _, _ = bible.parse(r)
            entry = notes.get(f"{book}.{c1}.{v1}")
            if entry:
                vod_notes[r] = {k: nl(v) for k, v in entry.items()}
    write(DATA / "verse_notes.json", vod_notes)

    # Saints and feasts per day, for the browser.
    unified = load("saints_unified.json")
    icons = {i["key"]: i for i in unified["icons"]}
    icon_meta = {i["key"]: i for i in load("icons.json")}
    traditions = {"eastern_orthodox": "eo", "coptic_orthodox": "oo", "catholic": "ca"}
    days = {v: {} for v in traditions.values()}
    for c in sorted(unified["commemorations"], key=lambda c: (c["date"]["month"], c["date"]["day"], c["order"])):
        t = traditions[c["tradition"]]
        key = f'{c["date"]["month"]}-{c["date"]["day"]}'
        life = (c.get("life") or {}).get("text")
        icon = (c.get("icon") or {}).get("key")
        days[t].setdefault(key, []).append({
            "n": nl(c["name"]),
            "k": c["kind"],
            "l": nl(life) if life else "",
            "i": Path(icons[icon]["asset"]).name if icon in icons else "",
            "o": bool(icon in icons and c["icon"].get("match") == "name"),
        })
    for t, d in days.items():
        write(PUBLIC / "data" / f"day-{t}.json", d)
    write(PUBLIC / "data" / "icons.json", [
        {"f": Path(i["file"]).name, "m": i["match"], "fb": i.get("fallback", False)} for i in load("icons.json")
    ])
    write(DATA / "icon_credits.json", [
        {"file": Path(i["asset"]).name, "title": i["title"], "artist": i.get("artist"), "licence": i["licence"], "page": i.get("page")}
        for i in unified["icons"]
    ])

    # Images.
    (PUBLIC / "icons").mkdir(parents=True, exist_ok=True)
    for f in (assets / "icons").glob("*.jpg"):
        shutil.copy2(f, PUBLIC / "icons" / f.name)
    (PUBLIC / "backgrounds").mkdir(parents=True, exist_ok=True)
    meta = {Path(b["file"]).name: b for b in json.loads((assets / "backgrounds" / "backgrounds.json").read_text())}
    for name in BACKGROUNDS:
        shutil.copy2(assets / "backgrounds" / name, PUBLIC / "backgrounds" / name)
    write(DATA / "backgrounds.json", [meta[n] | {"file": n} for n in BACKGROUNDS if n in meta])
    print(f"  public/icons  {len(list((PUBLIC / 'icons').glob('*.jpg')))} icons")

    # Legal texts.
    (DATA / "legal").mkdir(parents=True, exist_ok=True)
    for name in ("privacy_nl.md", "terms_nl.md"):
        shutil.copy2(assets / "legal" / name, DATA / "legal" / name)
    print("  src/data/legal")

    # The app's version, for the footer.
    gradle = (app / "app" / "build.gradle.kts").read_text()
    m = re.search(r'versionName\s*=\s*"([^"]+)"', gradle)
    write(DATA / "app.json", {"version": m.group(1) if m else ""})


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(Path(sys.argv[1]).resolve())
