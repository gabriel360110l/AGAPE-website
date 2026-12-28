# AGAPE Website

De website van AGAPE, de bijbel- en gebedsapp voor Oosters-Orthodoxe, Oriëntaals-Orthodoxe en Katholieke christenen.
Astro 4 + Tailwind, volledig statisch, in het Nederlands, in de stijl *Klassiek sacraal* van de app (licht en donker).

De inhoud komt rechtstreeks uit de app. [AGAPE-Android3](https://github.com/gabriel360110l/AGAPE-Android3) is de
enige bron (de iOS-app kopieert dezelfde inhoud); de website schrijft niets opnieuw.

## Pagina's

| Pad | Inhoud | Bron in de app |
|---|---|---|
| `/` | Startscherm met de deur van een kerk, een strook met **het uur van nu, vandaag en het volgende feest**, **Vandaag in de Kerk**, de **gebedsklok** (alle uren van je Kerk op een ring van 24 uur), waar je begint met lezen, de drie Kerken | `verse_of_day.json`, `saints_unified.json`, `Fasting.kt`, `LiturgicalCalendar.kt`, `prayers_*.json` |
| `/over/` | Wie wij zijn en wat we doen: waarom AGAPE, wat de app biedt, de drie Kerken apart, hoe we met bronnen werken, door wie | Teksten van de app en README; de aantallen komen uit `src/data` (`src/lib/facts.ts`) |
| `/app/` | Alle functies per tabblad, de stappen bij het begin, de drie stijlen en de openingen per Kerk | README en strings van de apps |
| `/kerk/` | De drie families, patriarchen en pausen, kerkgeschiedenis | `church.json` |
| `/bijbel/` | De canon per Kerk en alle boeken met inleiding | `books.json` |
| `/bijbel/verwijzingen/` | Alle kruisverwijzingen als boogdiagram; per vers de verwijzingen met de tekst, doorklikbaar | `bible.db` (`cross_refs`, Statenvertaling), via `tools/sync_crossrefs.py` |
| `/gebed/` + `/gebed/<boek>/<uur>/` | Horologion, Agpeya en Getijdengebed, elk uur volledig (bij uren met een tekst per weekdag kies je de dag), psalmen uit de Statenvertaling; losse gebeden | `prayers_eo/oo/ca.json`, `prayers_extra.json`, `bible.db` |
| `/kalender/` | Maand met feesten en vastendagen per Kerk, heiligen per dag, de komende twee weken, 15 artikelen | idem `/` en `church.json` |
| `/concilies/` + detail | 28 concilies met verhaal, besluiten, canons en volledige teksten | `councils.json`, `council_texts.json` |
| `/kerkvaders/` + detail | 31 Vaders: leven, leer, werken, citaat | `church.json` |
| `/heiligen/` + detail | 458 heiligen, doorzoekbaar | `saints.json`, `icons.json` |
| `/artikelen/` + detail | 42 artikelen over gebed, vasten, traditie en geschiedenis | `church.json` |
| `/tijdlijn/` | Concilies, Vaders en tien keerpunten per eeuw, per Kerk te filteren | `councils.json`, `church.json`; de keerpunten staan in de pagina zelf |
| `/weetjes/` | "Wist je dat?": korte feiten per onderwerp, met een link om verder te lezen; een strook ervan staat op andere pagina's (`Weetje.astro`) | eigen tekst van de site (`src/lib/weetjes.ts`) |
| `/hulp/` | Veelgestelde vragen en contact | eigen tekst van de site |
| `/privacy/`, `/voorwaarden/`, `/bronnen/`, en Engels: `/en/privacy/`, `/en/terms/` | Juridische teksten en licenties | `assets/legal`, README van de app |
| `/account-verwijderen/`, `/en/delete-account/` | Uitleg om je account in de app te verwijderen (Google Play vraagt om deze link; de site zelf heeft geen login) | eigen tekst van de site |

## Op elke pagina

- **Menu, zoeken en instellingen** staan in de kop (`Header.astro`). Het menu, de footer en de zoekfunctie lezen dezelfde lijst: `src/lib/nav.ts`.
- **Zoeken** (`Search.astro`, ook met `/` of Ctrl+K) zoekt in heiligen, Vaders, concilies, artikelen, gebeden en bijbelboeken, en begrijpt plaatsen als "Joh 3:16". De lijst wordt bij het bouwen gemaakt (`src/pages/data/site-index.json.ts`).
- **Instellingen** (`Settings.astro`, `src/lib/settings.ts`): Kerk, licht of donker, lettergrootte, lettertype, Engels ernaast, rustig beeld. Alles blijft in de browser van de bezoeker; er is geen account.
- **Iconen** zijn eigen tekeningen in `Icon.astro`. De boog van een kerkdeur keert terug in het logo, de iconen en de foto's (`.arch`, `.medal`, `.hero-arch`, `.door`).

- **Beweging** staat in `src/lib/motion.ts`, met [GSAP](https://gsap.com) (gratis, ook alle plugins). Het wordt pas na de pagina geladen, en alleen waar beweging mag. De kerkdeuren van het startscherm en de overgang tussen pagina's zijn gewone CSS.
- **Kruizen en kerken** zijn getekend in code: `src/lib/crosses.ts` (`Cross.astro` klein, `OrnateCross.astro` met goud en email) en `src/lib/churches.ts` (`Church.astro`, `Skyline.astro`). De voetsteun van het Orthodoxe kruis is links voor de kijker het hoogst.

De lettertypen (Cinzel, EB Garamond, Source Sans 3) komen uit `@fontsource` en worden met de site meegeleverd: er gaan geen
verzoeken naar Google. Met *reduce motion*, of met "Rustig beeld", staat alles stil.

## Ontwikkelen

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # statische site in dist/
npm run check    # controleert de kalender, bijbelplaatsen en de getallen in de weetjes (Node 22)
```

## Inhoud bijwerken

Na een wijziging in de app, met AGAPE-Android3 naast deze map:

```sh
python3 -I tools/sync_content.py ../AGAPE-Android3
python3 -I tools/sync_crossrefs.py ../AGAPE-Android3
python3 -I tools/sync_bible.py ../AGAPE-Android3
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
`/AGAPE-website/` staat, maakt `tools/make_relative.py` na het bouwen alle links relatief
en schrijft het `sitemap.xml`. Verhuist de site naar een eigen adres, pas dan `site` in `astro.config.mjs` aan.
