#!/usr/bin/env python3
"""Copies the content of the AGAPE app into the website.

The Android repository is the single source of truth for AGAPE's content (the iOS app copies it the same way).
This script reads its assets and writes the Dutch parts the website needs:

    src/data/*.json          books, church, councils, prayers, saints, verses of the day
    src/data/legal/*.md      privacy policy and terms
    public/data/day-*.json   the saints and feasts per day, read in the browser for "Vandaag"
    public/icons/            the saint and feast icons (public domain / CC0, Wikimedia Commons)
    public/backgrounds/      a few of the app's backgrounds
    public/prayer_art/       the paintings of the hours; public/church_art/ those of the Church section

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
    "art_byzantine_cathedral_nave.jpg",
    "church_candles_ljubljana.jpg",
    "church_candles_bulgaria.jpg",
    "cloister_jeronimos.jpg",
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


# Names and sources the app only has in English. Anything not listed here stays as it is.
NAMES = {
    # Patriarchs and popes
    "St Gregory the Theologian": "Gregorius de Theoloog", "St John Chrysostom": "Johannes Chrysostomus", "St Tarasius": "Tarasius",
    "St Photius the Great": "Photius de Grote", "St Tikhon": "Tichon", "St Mark the Evangelist": "Marcus de Evangelist",
    "St Athanasius the Great": "Athanasius de Grote", "St Cyril the Great": "Cyrillus de Grote", "St Dioscorus I": "Dioscorus I",
    "St Kyrillos VI": "Kyrillos VI", "Shenouda III": "Shenouda III", "St Severus of Antioch": "Severus van Antiochië", "St Peter": "Petrus",
    "St Leo the Great": "Leo de Grote", "St Gregory the Great": "Gregorius de Grote", "St Pius V": "Pius V", "St John XXIII": "Johannes XXIII",
    "St John Paul II": "Johannes Paulus II", "Francis": "Franciscus",
    # Key figures of the councils
    "Constantine the Great": "Constantijn de Grote", "Alexander of Alexandria": "Alexander van Alexandrië", "Athanasius (then a deacon)": "Athanasius (toen diaken)",
    "Hosius of Córdoba": "Hosius van Córdoba", "Eusebius of Caesarea": "Eusebius van Caesarea", "Meletius of Antioch": "Meletius van Antiochië",
    "Gregory the Theologian": "Gregorius de Theoloog", "Cyril of Jerusalem": "Cyrillus van Jeruzalem", "Gregory of Nyssa": "Gregorius van Nyssa",
    "Nectarius of Constantinople": "Nectarius van Constantinopel", "Cyril of Alexandria": "Cyrillus van Alexandrië", "Nestorius of Constantinople": "Nestorius van Constantinopel",
    "Pope Celestine I": "Paus Celestinus I", "John of Antioch": "Johannes van Antiochië", "Pope Leo I": "Paus Leo I",
    "Emperor Marcian and Empress Pulcheria": "Keizer Marcianus en keizerin Pulcheria", "Dioscorus of Alexandria": "Dioscorus van Alexandrië",
    "Anatolius of Constantinople": "Anatolius van Constantinopel", "Theodoret of Cyrus": "Theodoretus van Cyrrhus", "Emperor Justinian I": "Keizer Justinianus I",
    "Eutychius of Constantinople": "Eutychius van Constantinopel", "Pope Vigilius": "Paus Vigilius", "Emperor Constantine IV": "Keizer Constantijn IV",
    "Pope Agatho": "Paus Agatho", "George of Constantinople": "Georgius van Constantinopel", "Macarius of Antioch (condemned)": "Macarius van Antiochië (veroordeeld)",
    "Maximus the Confessor (†662)": "Maximus de Belijder (†662)", "Empress Irene": "Keizerin Irene", "Patriarch Tarasius": "Patriarch Tarasius",
    "Pope Hadrian I": "Paus Adrianus I", "John of Damascus (†749)": "Johannes van Damascus (†749)", "Theodore the Studite": "Theodorus de Studiet",
    "Emperor Basil I": "Keizer Basilius I", "Pope Adrian II": "Paus Adrianus II", "Pope Callixtus II": "Paus Callixtus II", "Emperor Henry V": "Keizer Hendrik V",
    "Pope Innocent II": "Paus Innocentius II", "Antipope Anacletus II": "Tegenpaus Anacletus II", "King Roger II of Sicily": "Koning Rogier II van Sicilië",
    "St Bernard of Clairvaux": "Bernardus van Clairvaux", "Arnold of Brescia": "Arnold van Brescia", "Pope Alexander III": "Paus Alexander III",
    "Emperor Frederick Barbarossa": "Keizer Frederik Barbarossa", "William of Tyre": "Willem van Tyrus", "Pope Innocent III": "Paus Innocentius III",
    "St Dominic": "Dominicus", "Archbishop Stephen Langton": "Aartsbisschop Stephen Langton", "Pope Innocent IV": "Paus Innocentius IV",
    "Emperor Frederick II": "Keizer Frederik II", "Thaddeus of Suessa": "Thaddeus van Suessa", "Pope Gregory X": "Paus Gregorius X",
    "Emperor Michael VIII Palaiologos": "Keizer Michaël VIII Palaiologos", "St Bonaventure": "Bonaventura", "St Thomas Aquinas (died on the way)": "Thomas van Aquino (stierf onderweg)",
    "Pope Clement V": "Paus Clemens V", "King Philip IV of France": "Koning Filips IV van Frankrijk", "King Sigismund": "Koning Sigismund",
    "Pope Gregory XII": "Paus Gregorius XII", "Antipope John XXIII": "Tegenpaus Johannes XXIII", "Pope Martin V": "Paus Martinus V", "Jan Hus": "Johannes Hus",
    "Pope Eugenius IV": "Paus Eugenius IV", "Emperor John VIII Palaiologos": "Keizer Johannes VIII Palaiologos", "Patriarch Joseph II": "Patriarch Jozef II",
    "Bessarion of Nicaea": "Bessarion van Nicea", "St Mark of Ephesus": "Marcus van Efeze", "Pope Julius II": "Paus Julius II", "Pope Leo X": "Paus Leo X",
    "Giles of Viterbo": "Egidius van Viterbo", "King Francis I of France": "Koning Frans I van Frankrijk", "Pope Paul III": "Paus Paulus III",
    "Pope Julius III": "Paus Julius III", "Pope Pius IV": "Paus Pius IV", "Cardinal Reginald Pole": "Kardinaal Reginald Pole", "St Charles Borromeo": "Carolus Borromeüs",
    "Pope Pius IX": "Paus Pius IX", "Cardinal Henry Edward Manning": "Kardinaal Henry Edward Manning", "Bishop Félix Dupanloup": "Bisschop Félix Dupanloup",
    "Bishop Karl Joseph von Hefele": "Bisschop Karl Joseph von Hefele", "Pope St John XXIII": "Paus Johannes XXIII", "Pope St Paul VI": "Paus Paulus VI",
    "Aurelius of Carthage": "Aurelius van Carthago", "Augustine of Hippo": "Augustinus van Hippo", "Emperor Justinian II": "Keizer Justinianus II",
    "Patriarch Paul III of Constantinople": "Patriarch Paulus III van Constantinopel", "Pope Sergius I": "Paus Sergius I", "Pope John VIII": "Paus Johannes VIII",
    "Gregory Palamas": "Gregorius Palamas", "Barlaam of Calabria": "Barlaäm van Calabrië", "Gregory Akindynos": "Gregorius Akindynos",
    "Nikephoros Gregoras": "Nikephoros Gregoras", "Emperor John VI Kantakouzenos": "Keizer Johannes VI Kantakouzenos",
    "Patriarch Dositheos II of Jerusalem": "Patriarch Dositheos II van Jeruzalem", "Patriarch Cyril Lucaris (†1638)": "Patriarch Cyrillus Lucaris (†1638)",
    "Catholicos Babken I": "Katholikos Babken I", "Catholicos Nerses II": "Katholikos Nerses II", "Catholicos John of Odzun": "Katholikos Johannes van Odzun",
    "Patriarch Athanasius III of Antioch": "Patriarch Athanasius III van Antiochië",
    # Sources of the quotations from the Fathers
    "To the Smyrnaeans 8": "Aan de Smyrneeërs 8", "Against Heresies IV.20.7": "Tegen de ketterijen IV.20.7", "On the Incarnation 54": "Over de menswording 54",
    "Apophthegmata, Anthony 7": "Apophthegmata, Antonius 7", "Homily on \"I will pull down my barns\"": "Homilie over “Ik zal mijn schuren afbreken”",
    "Letter 101 to Cledonius": "Brief 101 aan Cledonius", "Life of Moses II.239": "Het leven van Mozes II.239", "Commentary on the Diatessaron 1.18": "Commentaar op het Diatessaron 1.18",
    "Homily 50 on Matthew": "Homilie 50 over Matteüs", "Second Letter to Nestorius": "Tweede brief aan Nestorius", "Confessions I.1": "Belijdenissen I.1",
    "Sermon 21 on the Nativity": "Preek 21, over de Geboorte", "Acts of the Council of Chalcedon, Session I.332 (451)": "Handelingen van het Concilie van Chalcedon, zitting I.332 (451)",
    "Letter 1, to Oecumenius the Count (tr. E. W. Brooks, Patrologia Orientalis 12, 1915)": "Brief 1, aan graaf Oecumenius (vert. E. W. Brooks, Patrologia Orientalis 12, 1915)",
    "Chapters on Love I.1": "Hoofdstukken over de liefde I.1", "On the Divine Images I.16": "Over de heilige beelden I.16", "Ascetical Homilies 2": "Ascetische homilieën 2",
    "Commentary on Isaiah, Prologue": "Commentaar op Jesaja, proloog", "On the Unity of the Church 6": "Over de eenheid van de Kerk 6",
    "Martyrdom of Polycarp 9.3 (ANF 1)": "Het martelaarschap van Polycarpus 9.3 (ANF 1)", "Second Apology 13 (ANF 1)": "Tweede apologie 13 (ANF 1)",
    "Mystagogical Catechesis 5.21 (Catechetical Lecture 23.21, NPNF II/7)": "Mystagogische catechese 5.21 (NPNF II/7)", "On the Trinity 1.37 (NPNF II/9)": "Over de Drie-eenheid 1.37 (NPNF II/9)",
    "On the Holy Spirit 1.7.89 (NPNF II/10)": "Over de Heilige Geest 1.7.89 (NPNF II/10)", "Homilies on Ezekiel 1.7.8 (\"divina eloquia cum legente crescunt\")": "Homilieën over Ezechiël 1.7.8 (“divina eloquia cum legente crescunt”)",
    "Ecclesiastical History 5.24 (tr. Jane / Giles)": "Kerkgeschiedenis van het Engelse volk 5.24", "Homily on the Veil on Moses' Face (Memra 79, Bedjan III)": "Homilie over de sluier op het gezicht van Mozes (Memra 79, Bedjan III)",
    "Thirteen Discourses, Discourse 4 (tr. Budge, 1894)": "Dertien verhandelingen, verhandeling 4 (vert. Budge, 1894)", "On the Tongue (De lingua, CSCO 96:67, tr. from Wiesmann)": "Over de tong (De lingua, CSCO 96:67, naar Wiesmann)",
    "Book of Lamentations, Prayer 1 (tr. Samuelian)": "Boek der Klaagliederen, gebed 1 (vert. Samuelian)", "Homily on the Holy Transfiguration": "Homilie over de Gedaanteverandering",
    # Numbers and years
    "± 2,500": "± 2.500", "23 Armenian bishops, 8 vardapets, 6 Syriac bishops": "23 Armeense bisschoppen, 8 vardapets en 6 Syrische bisschoppen",
    "1908-1919 and 1910-1920": "1908–1919 en 1910–1920",
}
# The articles speak of "this app"; on the website a visitor reads the same text on this site.
WEB = [
    (r"[Hh]et tabblad Gebed van deze app", "het onderdeel Gebed op deze site"),
    (r"([Hh]et onderdeel \w+) van deze app", r"\1 op deze site"),
    (r"In het onderdeel concilies van deze app", "Bij de concilies op deze site"),
    (r"De knop Info in de lezer van deze app geeft bij elk hoofdstuk een uitleg", "Op deze site staat bij elk hoofdstuk een uitleg, die"),
    (r"een uitleg, die en laat zien", "een uitleg, die laat zien"),
    (r"voorlopige teksten van deze app", "voorlopige teksten van AGAPE"),
    (r"de app toont de teksten van vandaag", "je ziet de teksten van vandaag en kunt een andere dag kiezen"),
    (r"Deze app volgt", "AGAPE volgt"), (r"deze app nodigt je uit", "AGAPE nodigt je uit"), (r"De app volgt", "AGAPE volgt"),
]


def for_web(obj):
    if isinstance(obj, str):
        if obj in NAMES:
            return NAMES[obj]
        for old, new in WEB:
            obj = re.sub(old, new, obj)
        # A sentence keeps its capital.
        return re.sub(r"(^|[.!?] )het onderdeel", lambda m: m.group(1) + "Het onderdeel", obj)
    if isinstance(obj, dict):
        return {k: for_web(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [for_web(v) for v in obj]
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
        name = "Psalm" if book == "PSA" else self.names.get(book, book)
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
    write(DATA / "church.json", for_web(ordinal_eeuw(dutch(load("church.json")))))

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
    write(DATA / "councils.json", for_web(councils))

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
        write(DATA / f"prayers_{key}.json", for_web(book))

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
    write(DATA / "saints.json", for_web(saints))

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
    for folder in ("prayer_art", "church_art"):
        shutil.copytree(assets / folder, PUBLIC / folder, dirs_exist_ok=True)
    print(f"  public/icons  {len(list((PUBLIC / 'icons').glob('*.jpg')))} icons")

    # Legal texts.
    (DATA / "legal").mkdir(parents=True, exist_ok=True)
    for name in ("privacy_nl.md", "privacy_en.md", "terms_nl.md", "terms_en.md"):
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
