import type { IconName } from '../components/Icon.astro';

/** The map of the site: the header, the mobile menu, the footer and the search all read it from here. */
export interface NavLink { href: string; label: string; icon: IconName; note: string }
export interface NavGroup { key: string; label: string; icon: IconName; links: NavLink[] }

export const NAV: NavGroup[] = [
  { key: 'bijbel', label: 'Bijbel', icon: 'bible', links: [
    { href: '/bijbel/', label: 'Alle boeken', icon: 'bible', note: 'De canon van jouw Kerk, elk hoofdstuk met uitleg' },
    { href: '/bijbel/zoeken/', label: 'Zoeken in de Bijbel', icon: 'search', note: 'Een woord, een zin of een plaats als Joh 3:16' },
    { href: '/bijbel/verwijzingen/', label: 'Kruisverwijzingen', icon: 'links', note: '45.000 verbanden tussen de verzen in één beeld' },
  ] },
  { key: 'gebed', label: 'Gebed', icon: 'candle', links: [
    { href: '/gebed/', label: 'De getijden', icon: 'clock', note: 'Horologion, Agpeya en Getijdengebed, elk uur' },
    { href: '/gebed/#leren-bidden', label: 'Leren bidden', icon: 'pray', note: 'Korte gidsen om te beginnen' },
    { href: '/gebed/#gebeden', label: 'Gebeden', icon: 'candle', note: 'Onze Vader, geloofsbelijdenis, Psalm 51 en meer' },
    { href: '/gebed/#gebedssnoer', label: 'Gebedssnoer en rozenkrans', icon: 'beads', note: 'Bidden met de tsjotki of de rozenkrans' },
  ] },
  { key: 'kalender', label: 'Kalender', icon: 'calendar', links: [
    { href: '/kalender/', label: 'Vandaag en deze maand', icon: 'calendar', note: 'Feesten, vasten en de heiligen van elke dag' },
    { href: '/kalender/#feesten', label: 'Komende feesten', icon: 'feast', note: 'Hoeveel dagen nog, en de datum van Pasen' },
    { href: '/kalender/#artikelen', label: 'Het kerkelijk jaar', icon: 'article', note: 'Korte artikelen over vasten en feesten' },
  ] },
  { key: 'heiligen', label: 'Heiligen', icon: 'saint', links: [
    { href: '/heiligen/', label: 'Alle heiligen', icon: 'saint', note: 'Levens, feestdagen en iconen' },
    { href: '/kerkvaders/', label: 'Kerkvaders', icon: 'father', note: 'Leven, leer en werken van de Vaders' },
  ] },
  { key: 'kerk', label: 'De Kerk', icon: 'church', links: [
    { href: '/kerk/', label: 'Drie families', icon: 'church', note: 'Oosters-, Oriëntaals-Orthodox en Katholiek' },
    { href: '/tijdlijn/', label: 'Tijdlijn', icon: 'timeline', note: 'Van Pinksteren tot vandaag' },
    { href: '/concilies/', label: 'Concilies', icon: 'council', note: 'Besluiten, canons en volledige teksten' },
    { href: '/weetjes/', label: 'Wist je dat?', icon: 'spark', note: 'Kleine feiten over Bijbel, gebed en Kerk' },
    { href: '/artikelen/', label: 'Artikelen', icon: 'article', note: 'Gebed, vasten, traditie en geschiedenis' },
  ] },
  { key: 'over', label: 'Over', icon: 'info', links: [
    { href: '/over/', label: 'Over ons', icon: 'heart', note: 'Wie wij zijn en hoe we werken' },
    { href: '/hulp/', label: 'Vragen en contact', icon: 'help', note: 'Antwoorden, en waar je ons bereikt' },
    { href: '/app/', label: 'De app', icon: 'phone', note: 'AGAPE voor Android en iPhone' },
    { href: '/bronnen/', label: 'Bronnen en licenties', icon: 'sources', note: 'Waar elke tekst en elk beeld vandaan komt' },
  ] },
];
