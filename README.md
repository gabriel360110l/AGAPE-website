# AGAPE Website

De website van AGAPE, de bijbel- en gebedsapp voor Oosters-Orthodoxe, Oriëntaals-Orthodoxe en Katholieke christenen.
Astro 4 + Tailwind, volledig statisch, in het Nederlands, in de stijl *Klassiek sacraal* van de app (licht en donker).

De inhoud komt rechtstreeks uit de app. [AGAPE-Android3](https://github.com/gabriel360110l/AGAPE-Android3) is de
enige bron (de iOS-app kopieert dezelfde inhoud); de website schrijft niets opnieuw.

## Pagina's

| Pad | Inhoud | Bron in de app |
|---|---|---|
| `/` | Welkom, **Vandaag in de Kerk** (datum in drie kalenders, feest of vasten, vers van de dag, heilige van de dag met icoon), het uur van nu, de drie Kerken, download | `verse_of_day.json`, `saints_unified.json`, `Fasting.kt`, `LiturgicalCalendar.kt`, `prayers_*.json` |
| `/over/` | Wie wij zijn en wat we doen: waarom AGAPE, wat de app biedt, de drie Kerken apart, hoe we met bronnen werken, door wie | Teksten van de app en README; de aantallen komen uit `src/data` (`src/lib/facts.ts`) |
| `/app/` | Alle functies per tabblad, de stappen bij het begin, de drie stijlen en de openingen per Kerk | README en strings van de apps |
| `/kerk/` | De drie families, patriarchen en pausen, kerkgeschiedenis | `church.json` |
| `/bijbel/` | De canon per Kerk en alle boeken met inleiding | `books.json` |
| `/bijbel/verwijzingen/` | Alle kruisverwijzingen als boogdiagram; per vers de verwijzingen met de tekst, doorklikbaar | `bible.db` (`cross_refs`, Statenvertaling), via `tools/sync_crossrefs.py` |
| `/gebed/` + `/gebed/<boek>/<uur>/` | Horologion, Agpeya en Getijdengebed, elk uur volledig, psalmen uit de Statenvertaling; losse gebeden | `prayers_eo/oo/ca.json`, `prayers_extra.json`, `bible.db` |
| `/kalender/` | Maand met feesten en vastendagen per Kerk, heiligen per dag, de komende twee weken, 15 artikelen | idem `/` en `church.json` |
| `/concilies/` + detail | 28 concilies met verhaal, besluiten, canons en volledige teksten | `councils.json`, `council_texts.json` |
| `/kerkvaders/` + detail | 31 Vaders: leven, leer, werken, citaat | `church.json` |
| `/heiligen/` + detail | 458 heiligen, doorzoekbaar | `saints.json`, `icons.json` |
| `/artikelen/` + detail | 42 artikelen over gebed, vasten, traditie en geschiedenis | `church.json` |
| `/leesplannen/` | De 8 leesplannen | `plans.json` |
| `/privacy/`, `/voorwaarden/`, `/bronnen/` | Juridische teksten en licenties | `assets/legal`, README van de app |

De keuze van de Kerk (in de kop van elke pagina) wordt alleen in de browser bewaard en geldt voor alle pagina's.

Het startscherm (`src/components/Hero.astro`) volgt het openingsscherm van de app: gouden stralen achter het kruis van de gekozen
Kerk, A G A P E letter voor letter, dan "GOD IS LIEFDE". Alleen `opacity` en `transform` bewegen; met *reduce motion* staat het stil,
en binnen één bezoek speelt de opening maar één keer. De lettertypen (Cinzel, EB Garamond, Source Sans 3) komen uit
`@fontsource` en worden met de site meegeleverd: er gaan geen verzoeken naar Google.

## Ontwikkelen

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # statische site in dist/
```

## Inhoud bijwerken

Na een wijziging in de app, met AGAPE-Android3 naast deze map:

```sh
python3 -I tools/sync_content.py ../AGAPE-Android3
python3 -I tools/sync_crossrefs.py ../AGAPE-Android3
```

Dit schrijft de Nederlandse inhoud naar `src/data/`, de heiligen per dag naar `public/data/`, en kopieert de iconen
en een aantal achtergronden naar `public/`. De tweede schrijft de kruisverwijzingen en de Statenvertaling per hoofdstuk naar `public/data/xref/`, met de
verzen omgezet naar de nummering van de Statenvertaling. Bewerk deze bestanden niet met de hand.

De kerkelijke kalender (`src/lib/calendar.ts`) is een directe vertaling van `ChurchCalendar.kt`,
`LiturgicalCalendar.kt` en `Fasting.kt`; pas hem mee aan als die in de app veranderen.

## Publiceren

Elke push naar `main` bouwt de site en zet hem op GitHub Pages (`.github/workflows/deploy.yml`):
https://gabriel360110l.github.io/AGAPE-website/

Eenmalig instellen: *Settings → Pages → Build and deployment → Source: GitHub Actions*. Omdat de site onder
`/AGAPE-website/` staat, maakt `tools/make_relative.py` na het bouwen alle links relatief.
