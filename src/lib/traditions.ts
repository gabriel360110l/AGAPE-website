/** The three Churches of the AGAPE app, with the texts of the app's "Kies je Kerk" screen. */
export type Tradition = 'EASTERN_ORTHODOX' | 'ORIENTAL_ORTHODOX' | 'CATHOLIC';

export interface TraditionInfo {
  id: Tradition;
  short: 'eo' | 'oo' | 'ca';
  name: string;
  adjective: string;
  desc: string;
  prayerBook: string;
  canon: string;
  councils: string;
  cross: 'byzantine' | 'coptic' | 'latin';
  transition: { title: string; text: string };
  greeting: string;
}

export const TRADITIONS: TraditionInfo[] = [
  {
    id: 'EASTERN_ORTHODOX',
    short: 'eo',
    name: 'Oosters-Orthodox',
    adjective: 'Oosters-Orthodoxe',
    desc: 'Grieks-, Russisch-, Servisch-, Roemeens-, Antiochisch-Orthodox en andere. Horologion, canon van de Septuagint, zeven oecumenische concilies.',
    prayerBook: 'Horologion',
    canon: 'Canon van de Septuagint',
    councils: 'Zeven oecumenische concilies',
    cross: 'byzantine',
    transition: {
      title: 'De dubbelkoppige adelaar',
      text: 'De gegraveerde adelaar met IC XC NI KA op zijn borst kleurt goud, zwaard en rijksappel glijden binnen, de Byzantijnse kroon daalt neer en de vleugels heffen zich.',
    },
    greeting: 'Christus is opgestaan!',
  },
  {
    id: 'ORIENTAL_ORTHODOX',
    short: 'oo',
    name: 'Oriëntaals-Orthodox',
    adjective: 'Oriëntaals-Orthodoxe',
    desc: 'Koptische, Syrische, Armeense, Ethiopische, Eritrese en Malankara-kerken. Agpeya, Koptische canon, drie oecumenische concilies.',
    prayerBook: 'Agpeya',
    canon: 'Koptische canon',
    councils: 'Drie oecumenische concilies',
    cross: 'coptic',
    transition: {
      title: 'De staf van Mozes',
      text: 'De gegraveerde staf met het Koptische klaverkruis rijst op, twee slangen klimmen langs de schacht naar het kruis, het kruis ontbrandt en robijnen en smaragden lichten op.',
    },
    greeting: 'Christus is opgestaan!',
  },
  {
    id: 'CATHOLIC',
    short: 'ca',
    name: 'Katholiek',
    adjective: 'Katholieke',
    desc: 'De Latijnse Kerk en de Oosters-Katholieke Kerken. Getijdengebed, canon van 73 boeken, alle 21 oecumenische concilies.',
    prayerBook: 'Getijdengebed',
    canon: 'Canon van 73 boeken',
    councils: 'Alle 21 oecumenische concilies',
    cross: 'latin',
    transition: {
      title: 'De Heilige Deur',
      text: 'Zwarte gegraveerde deuren (EGO SUM OSTIUM) in een klassiek portaal: de gekruiste sleutels van Petrus vliegen in de sloten, een gouden naad opent zich en de deuren zwaaien wijd open.',
    },
    greeting: 'Christus is verrezen, alleluia!',
  },
];

export const byId = (id: string) => TRADITIONS.find((t) => t.id === id)!;
export const byShort = (s: string) => TRADITIONS.find((t) => t.short === s)!;
export const traditionNames = (ids: string[]) => ids.map((id) => byId(id).name);
