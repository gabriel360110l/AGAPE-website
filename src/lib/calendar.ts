/**
 * The church calendar of the AGAPE app, carried over value for value from the Android source
 * (data/calendar/ChurchCalendar.kt, LiturgicalCalendar.kt and Fasting.kt): Pascha for East and West, the Coptic date,
 * the principal feasts of each Church and whether a day is a fast day. Works in the browser and at build time.
 */
import type { Tradition } from './traditions';

export type Rank = 'GREAT' | 'MAJOR' | 'SEASON';
export interface Feast { en: string; nl: string; rank: Rank }
export type FastLevel = 'NONE' | 'FREE' | 'NO_MEAT' | 'FAST' | 'STRICT';
export interface DayStatus { level: FastLevel; season: string | null; feast: Feast | null; fish: boolean; label: string }

const DAY = 86_400_000;
export const JULIAN_OFFSET = 13;

/** A calendar date without time, as days since 1 January 1970 (like Java's LocalDate.toEpochDay). */
export const epochDay = (y: number, m: number, d: number) => Math.round(Date.UTC(y, m - 1, d) / DAY);
export const fromEpochDay = (n: number) => {
  const dt = new Date(n * DAY);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), dow: dt.getUTCDay() };
};
export const todayLocal = () => {
  const now = new Date();
  return epochDay(now.getFullYear(), now.getMonth() + 1, now.getDate());
};

export function orthodoxPascha(year: number): number {
  const a = year % 4, b = year % 7, c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  return epochDay(year, month, day) + JULIAN_OFFSET;
}

export function westernEaster(year: number): number {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return epochDay(year, month, day);
}

export const pascha = (t: Tradition, year: number) => (t === 'CATHOLIC' ? westernEaster(year) : orthodoxPascha(year));

const COPTIC_EPOCH = 1825030;
export const COPTIC_MONTHS = ['Thoot', 'Paopi', 'Hathor', 'Kiahk', 'Tobi', 'Amshir', 'Baramhat', 'Baramoeda', 'Bashans', 'Paoni', 'Epip', 'Mesra', 'Nasie'];

export function coptic(day: number) {
  const jdn = day + 2440588;
  const year = Math.floor((4 * (jdn - COPTIC_EPOCH) + 1463) / 1461);
  const start = COPTIC_EPOCH + 365 * (year - 1) + Math.floor(year / 4);
  const doy = jdn - start;
  return { year, month: Math.floor(doy / 30) + 1, day: (doy % 30) + 1 };
}

export const julian = (day: number) => fromEpochDay(day - JULIAN_OFFSET);

function advent(year: number): number {
  let d = epochDay(year, 11, 27);
  while (fromEpochDay(d).dow !== 0) d++;
  return d;
}

const f = (en: string, nl: string, rank: Rank): Feast => ({ en, nl, rank });

export function feasts(t: Tradition, day: number): Feast[] {
  const { y, m, d } = fromEpochDay(day);
  const fp = day - pascha(t, y);
  const out: Feast[] = [];
  const fixed = (list: [number, number, string, string][]) =>
    list.filter(([mm, dd]) => mm === m && dd === d).forEach(([, , en, nl]) => out.push(f(en, nl, 'GREAT')));
  if (t === 'EASTERN_ORTHODOX') {
    const mv: Record<number, Feast> = {
      [-48]: f('Clean Monday · Great Lent begins', 'Schone Maandag · begin van de Grote Vasten', 'SEASON'),
      [-7]: f('Palm Sunday', 'Palmzondag', 'GREAT'),
      [-2]: f('Great and Holy Friday', 'Grote en Heilige Vrijdag', 'GREAT'),
      0: f('Pascha · The Resurrection of the Lord', 'Pascha · De Verrijzenis van de Heer', 'GREAT'),
      39: f('Ascension', 'Hemelvaart', 'GREAT'),
      49: f('Pentecost', 'Pinksteren', 'GREAT'),
    };
    if (mv[fp]) out.push(mv[fp]);
    fixed([
      [1, 6, 'Theophany', 'Theofanie'], [2, 2, 'Meeting of the Lord', 'Ontmoeting van de Heer'],
      [3, 25, 'Annunciation', 'Annunciatie'], [8, 6, 'Transfiguration', 'Gedaanteverandering'],
      [8, 15, 'Dormition of the Theotokos', 'Ontslapen van de Moeder Gods'], [9, 8, 'Nativity of the Theotokos', 'Geboorte van de Moeder Gods'],
      [9, 14, 'Exaltation of the Cross', 'Kruisverheffing'], [11, 21, 'Entry of the Theotokos', 'Intrede van de Moeder Gods'],
      [12, 25, 'Nativity of Christ', 'Geboorte van Christus'],
    ]);
    if (m === 11 && d === 15) out.push(f('Nativity Fast begins', 'Begin van de Kerstvasten', 'SEASON'));
  } else if (t === 'ORIENTAL_ORTHODOX') {
    const mv: Record<number, Feast> = {
      [-69]: f('Fast of Jonah (Nineveh) begins', 'Vasten van Jona (Nineve) begint', 'SEASON'),
      [-55]: f('Great Lent begins', 'De Grote Vasten begint', 'SEASON'),
      [-7]: f('Palm Sunday', 'Palmzondag', 'GREAT'),
      [-2]: f('Good Friday', 'Goede Vrijdag', 'GREAT'),
      0: f('Feast of the Resurrection', 'Feest van de Verrijzenis', 'GREAT'),
      39: f('Ascension', 'Hemelvaart', 'GREAT'),
      49: f('Pentecost', 'Pinksteren', 'GREAT'),
    };
    if (mv[fp]) out.push(mv[fp]);
    const c = coptic(day);
    const cf: [number, number, Feast][] = [
      [1, 1, f('Nayrouz · Coptic New Year', 'Nayrouz · Koptisch Nieuwjaar', 'MAJOR')],
      [1, 17, f('Feast of the Cross', 'Feest van het Kruis', 'MAJOR')],
      [5, 11, f('Theophany', 'Theofanie', 'GREAT')],
      [7, 29, f('Annunciation', 'Annunciatie', 'GREAT')],
      [9, 24, f('Entry of the Lord into Egypt', 'Intocht van de Heer in Egypte', 'MAJOR')],
      [11, 5, f('Feast of the Apostles', 'Feest van de Apostelen', 'MAJOR')],
      [12, 16, f('Assumption of St Mary', 'Opneming van de heilige Maria', 'MAJOR')],
    ];
    cf.forEach(([mm, dd, fe]) => { if (c.month === mm && c.day === dd) out.push(fe); });
    if (m === 1 && d === 7) out.push(f('Nativity of Christ', 'Geboorte van Christus', 'GREAT'));
  } else {
    const mv: Record<number, Feast> = {
      [-46]: f('Ash Wednesday', 'Aswoensdag', 'SEASON'),
      [-7]: f('Palm Sunday', 'Palmzondag', 'GREAT'),
      [-3]: f('Holy Thursday', 'Witte Donderdag', 'GREAT'),
      [-2]: f('Good Friday', 'Goede Vrijdag', 'GREAT'),
      0: f('Easter Sunday', 'Pasen', 'GREAT'),
      39: f('Ascension', 'Hemelvaart', 'GREAT'),
      49: f('Pentecost', 'Pinksteren', 'GREAT'),
      56: f('Holy Trinity', 'Heilige Drie-eenheid', 'MAJOR'),
      60: f('Corpus Christi', 'Sacramentsdag', 'MAJOR'),
      68: f('Sacred Heart', 'Heilig Hart', 'MAJOR'),
    };
    if (mv[fp]) out.push(mv[fp]);
    const adv = advent(y);
    if (day === adv) out.push(f('First Sunday of Advent', 'Eerste zondag van de Advent', 'SEASON'));
    if (day === adv - 7) out.push(f('Christ the King', 'Christus Koning', 'MAJOR'));
    fixed([
      [1, 1, 'Mary, Mother of God', 'Maria, Moeder van God'], [1, 6, 'Epiphany', 'Driekoningen'],
      [2, 2, 'Presentation of the Lord', 'Opdracht van de Heer'], [3, 19, 'St Joseph', 'Heilige Jozef'],
      [3, 25, 'Annunciation', 'Aankondiging van de Heer'], [6, 29, 'Sts Peter and Paul', 'Heiligen Petrus en Paulus'],
      [8, 6, 'Transfiguration', 'Gedaanteverandering'], [8, 15, 'Assumption of Mary', 'Maria-Tenhemelopneming'],
      [11, 1, 'All Saints', 'Allerheiligen'], [11, 2, 'All Souls', 'Allerzielen'],
      [12, 8, 'Immaculate Conception', 'Onbevlekte Ontvangenis'], [12, 25, 'Christmas', 'Kerstmis'],
    ]);
  }
  return out;
}

const md = (m: number, d: number) => m * 100 + d;
const between = (m: number, d: number, from: number, to: number) => md(m, d) >= from && md(m, d) <= to;

function weekly(dow: number): [FastLevel, string | null] {
  if (dow === 3) return ['FAST', 'Woensdag'];
  if (dow === 5) return ['FAST', 'Vrijdag'];
  return ['NONE', null];
}

function byzantine(day: number, fp: number): [FastLevel, string | null] {
  const { m, d, dow } = fromEpochDay(day);
  const p = 49;
  if (fp === -2 || fp === -1) return ['STRICT', 'Goede Week'];
  if (fp === -48) return ['STRICT', 'Grote Vasten'];
  if (fp >= -6 && fp <= -3) return ['FAST', 'Goede Week'];
  if (fp >= -47 && fp <= -7) return ['FAST', 'Grote Vasten'];
  if (fp >= -55 && fp <= -49) return ['NO_MEAT', 'Kaasweek'];
  if (fp >= -69 && fp <= -64) return ['FREE', 'Week na de Tollenaar en de Farizeeër'];
  if (fp >= 0 && fp <= 6) return ['FREE', 'Lichte Week'];
  if (fp >= p && fp <= p + 6) return ['FREE', 'Week na Pinksteren'];
  if (between(m, d, 1225, 1231) || between(m, d, 101, 104)) return ['FREE', 'Twaalf dagen van Kerstmis'];
  if (m === 1 && d === 5) return ['STRICT', 'Vooravond van Theofanie'];
  if (m === 1 && d === 6) return ['FREE', null];
  if (m === 8 && d === 29) return ['STRICT', 'Onthoofding van Johannes de Voorloper'];
  if (m === 9 && d === 14) return ['STRICT', 'Kruisverheffing'];
  if (between(m, d, 1115, 1224)) return ['FAST', 'Kerstvasten'];
  if (between(m, d, 801, 814)) return ['FAST', 'Vasten van de Moeder Gods'];
  if (fp >= p + 8 && between(m, d, 501, 628)) return ['FAST', 'Apostelvasten'];
  return weekly(dow);
}

/** The vigil fast before the Nativity and Theophany; when the eve falls in a weekend it starts on the Friday before. */
function paramoun(day: number): [FastLevel, string] | null {
  const { y, dow } = fromEpochDay(day);
  const theophany = [18, 19, 20, 21].map((d) => epochDay(y, 1, d)).find((n) => { const c = coptic(n); return c.month === 5 && c.day === 11; })!;
  const weekend = (n: number) => [0, 6].includes(fromEpochDay(n).dow);
  for (const [feast, name] of [[epochDay(y, 1, 7), 'Paramoun van Kerstmis'], [theophany, 'Paramoun van Theofanie']] as [number, string][]) {
    let first = feast - 1;
    while (weekend(first)) first--;
    if (day >= first && day < feast) return [dow === 0 || dow === 6 ? 'FAST' : 'STRICT', name];
  }
  return null;
}

function copticFast(day: number, fp: number): [FastLevel, string | null] {
  const { m, d, dow } = fromEpochDay(day);
  const c = coptic(day);
  if (fp === -2 || fp === -1) return ['STRICT', 'Goede Week'];
  if (fp >= -7 && fp <= -3) return ['FAST', 'Goede Week'];
  if (fp >= -55 && fp <= -8) return ['FAST', 'Grote Vasten'];
  if (fp >= -69 && fp <= -67) return ['FAST', 'Vasten van Nineve'];
  if (fp >= 0 && fp <= 49) return ['FREE', 'De Heilige Vijftig Dagen'];
  if (fp > 49 && (c.month === 9 || c.month === 10 || (c.month === 11 && c.day <= 4))) return ['FAST', 'Apostelvasten'];
  if (c.month === 12 && c.day >= 1 && c.day <= 15) return ['FAST', 'Vasten van de heilige Maria'];
  const eve = paramoun(day);
  if (eve) return eve;
  if (between(m, d, 1125, 1231) || between(m, d, 101, 105)) return ['FAST', 'Kerstvasten'];
  if (m === 1 && d === 7) return ['FREE', null];
  if (c.month === 5 && c.day === 11) return ['FREE', null];
  return weekly(dow);
}

function latin(day: number, fp: number): [FastLevel, string | null] {
  const { m, d, dow } = fromEpochDay(day);
  const lent = 'Veertigdagentijd';
  const solemnity = fp === 68 || [[1, 1], [1, 6], [3, 19], [3, 25], [6, 24], [6, 29], [8, 15], [11, 1], [12, 8], [12, 25]].some(([mm, dd]) => mm === m && dd === d);
  if (fp === -46) return ['STRICT', 'Aswoensdag'];
  if (fp === -2) return ['STRICT', 'Goede Vrijdag'];
  if (fp >= 0 && fp <= 7) return ['FREE', 'Paasoctaaf'];
  if (dow === 5 && solemnity) return ['NONE', null];
  if (dow === 5) return ['NO_MEAT', fp >= -45 && fp <= -1 ? lent : 'Vrijdag'];
  if (fp >= -45 && fp <= -1) return ['NONE', lent];
  return ['NONE', null];
}

export const LEVEL_LABEL: Record<FastLevel, string> = {
  NONE: 'Geen vastendag', FREE: 'Vastenvrij', NO_MEAT: 'Geen vlees', FAST: 'Vastendag', STRICT: 'Strenge vasten',
};

export function status(t: Tradition, day: number): DayStatus {
  const feast = feasts(t, day).find((x) => x.rank !== 'SEASON') ?? null;
  const fp = day - pascha(t, fromEpochDay(day).y);
  const [level, season] = t === 'EASTERN_ORTHODOX' ? byzantine(day, fp) : t === 'ORIENTAL_ORTHODOX' ? copticFast(day, fp) : latin(day, fp);
  const fish = t === 'EASTERN_ORTHODOX' && level === 'FAST' && !!feast && feast.rank === 'GREAT';
  const label = [LEVEL_LABEL[level], season].filter(Boolean).join(' · ') + (fish ? ' · vis toegestaan' : '');
  return { level, season, feast, fish, label };
}

const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const WEEKDAYS = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
export const formatDay = (day: number, weekday = true) => {
  const { y, m, d, dow } = fromEpochDay(day);
  return `${weekday ? WEEKDAYS[dow] + ' ' : ''}${d} ${MONTHS[m - 1]} ${y}`;
};
export const formatShort = (day: number) => {
  const { m, d, dow } = fromEpochDay(day);
  return `${WEEKDAYS[dow].slice(0, 2)} ${d} ${MONTHS[m - 1].slice(0, 3)}`;
};
export const formatCoptic = (day: number) => {
  const c = coptic(day);
  return `${c.day} ${COPTIC_MONTHS[c.month - 1]} ${c.year} A.M.`;
};
export const formatJulian = (day: number) => {
  const j = julian(day);
  return `${j.d} ${MONTHS[j.m - 1]} (oude stijl)`;
};

/** The coming feasts (not the seasons) from [from], for at most [days] days, with the day they fall on. */
export function upcomingFeasts(t: Tradition, from: number, days = 365): { day: number; feast: Feast }[] {
  return Array.from({ length: days }, (_, i) => from + i)
    .flatMap((day) => feasts(t, day).filter((x) => x.rank !== 'SEASON').map((feast) => ({ day, feast })));
}
export const inDays = (n: number) => (n === 0 ? 'vandaag' : n === 1 ? 'morgen' : `over ${n} dagen`);
