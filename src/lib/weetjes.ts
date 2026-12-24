import type { IconName } from '../components/Icon.astro';

/** "Wist je dat?": short facts, each with the page of the site where you can read on. Counts are checked in tools/check.ts. */
export type Topic = 'bijbel' | 'gebed' | 'kalender' | 'kerk' | 'heiligen' | 'tekens';
export const TOPICS: Record<Topic, { label: string; icon: IconName }> = {
  bijbel: { label: 'Bijbel', icon: 'bible' },
  gebed: { label: 'Gebed', icon: 'candle' },
  kalender: { label: 'Kalender', icon: 'calendar' },
  kerk: { label: 'Kerk', icon: 'church' },
  heiligen: { label: 'Heiligen', icon: 'saint' },
  tekens: { label: 'Tekens', icon: 'father' },
};
export interface Weetje { topic: Topic; title: string; text: string; href: string; link: string }

const w = (topic: Topic, title: string, text: string, href: string, link: string): Weetje => ({ topic, title, text, href, link });
export const WEETJES: Weetje[] = [
  w('bijbel', 'Het kortste vers telt twee woorden', '“Jezus weende.” Zo kort is Johannes 11:35 in de Statenvertaling. Jezus staat dan bij het graf van zijn vriend Lazarus.', '/bijbel/jhn/11/#v35', 'Lees Johannes 11'),
  w('tekens', 'De schuine balk wijst naar de goede moordenaar', 'De onderste balk van het Orthodoxe kruis is de voetsteun. De kant die omhoog wijst, is de kant van de moordenaar die Jezus om genade vroeg. De bovenste balk staat voor het opschrift van Pilatus.', '/bijbel/luk/23/#v42', 'Lees Lucas 23'),
  w('kerk', 'In Antiochië kregen christenen hun naam', 'Volgens Handelingen 11:26 werden de leerlingen daar voor het eerst christenen genoemd.', '/bijbel/act/11/#v26', 'Lees Handelingen 11'),
  w('gebed', 'Zeven keer per dag', '“Ik loof U zeven maal des daags”, staat in Psalm 119. De Agpeya van de Koptische Kerk heeft zeven uren voor overdag en de nacht.', '/bijbel/psa/119/#v164', 'Lees Psalm 119'),
  w('kalender', 'De Kopten tellen vanaf het jaar 284', 'In dat jaar kwam keizer Diocletianus aan de macht, onder wie veel christenen in Egypte stierven. Daarom heet deze jaartelling de Era van de Martelaren.', '/artikelen/tradition-oo-feasts/', 'Het Koptische jaar'),
  w('heiligen', 'Vijf keer verbannen', 'Athanasius van Alexandrië verdedigde het geloof van Nicea en moest daarvoor vijf keer zijn stad verlaten. Hij kwam elke keer terug.', '/kerkvaders/athanasius/', 'Over Athanasius'),

  w('bijbel', 'Psalm 119 volgt het alfabet', 'Het langste hoofdstuk van de Bijbel telt 176 verzen: acht voor elk van de 22 letters van het Hebreeuwse alfabet.', '/bijbel/psa/119/', 'Lees Psalm 119'),
  w('bijbel', 'Het kortste hoofdstuk is een loflied', 'Psalm 117 heeft maar twee verzen, en die roepen alle volken op om God te loven.', '/bijbel/psa/117/', 'Lees Psalm 117'),
  w('bijbel', 'Het boek Ester noemt God niet', 'In de Hebreeuwse tekst van Ester komt Gods naam niet voor. In de Griekse toevoegingen, die de Orthodoxe en Katholieke Bijbel ook lezen, bidt Ester wel tot Hem.', '/bijbel/est/4/', 'Lees Ester 4'),
  w('bijbel', 'Twee boeken beginnen met dezelfde woorden', 'Genesis en het Evangelie van Johannes beginnen allebei met “In den beginne”. Johannes doet dat met opzet: hij vertelt over het Woord dat er al was.', '/bijbel/jhn/1/', 'Lees Johannes 1'),
  w('bijbel', 'Het langste vers', 'Ester 8:9 telt in de Statenvertaling ruim tachtig woorden. Het gaat over een brief aan 127 landschappen, van Indië tot Morenland.', '/bijbel/est/8/#v9', 'Lees Ester 8'),
  w('bijbel', 'Honderddrieënvijftig vissen', 'Johannes telt de vissen in het net precies: 153. En al waren het er zoveel, het net scheurde niet.', '/bijbel/jhn/21/#v11', 'Lees Johannes 21'),
  w('bijbel', 'Het kleinste boek van het Oude Testament', 'Obadja heeft één hoofdstuk van 21 verzen. Je leest het in een paar minuten uit.', '/bijbel/oba/1/', 'Lees Obadja'),
  w('bijbel', 'Wie noemde de 27 boeken het eerst?', 'De oudste bekende lijst met precies de 27 boeken van ons Nieuwe Testament staat in een brief van Athanasius, voor Pasen in 367.', '/kerkvaders/athanasius/', 'Over Athanasius'),

  w('gebed', 'Bidden naar het oosten', 'Veel christenen bidden naar het oosten, waar de zon opkomt. Het herinnert aan de Heer die terugkomt zoals de bliksem “uitgaat van het oosten”.', '/bijbel/mat/24/#v27', 'Lees Matteüs 24'),
  w('gebed', 'Hetzelfde kruisteken, een andere kant op', 'Oosters-Orthodoxen gaan van de rechterschouder naar de linker. Kopten en katholieken gaan van links naar rechts.', '/artikelen/guide-prayer-body/', 'Bidden met het lichaam'),
  w('gebed', '59 kralen', 'Zoveel kralen heeft een rozenkrans. De vijf geheimen van het licht zijn de jongste: paus Johannes Paulus II voegde ze in 2002 toe.', '/gebed/#gebedssnoer', 'Over de rozenkrans'),
  w('gebed', 'Scharnieren van de dag', 'Zo noemt de Katholieke Kerk het ochtendgebed en het avondgebed, de Lauden en de Vespers. De hele dag draait eromheen.', '/artikelen/tradition-ca-prayer/', 'Het Getijdengebed'),
  w('gebed', 'Drie woorden om altijd te bidden', '“Bidt zonder ophouden”, schrijft Paulus. In het Oosten bidden velen daarom het Jezusgebed, op het ritme van hun adem.', '/artikelen/tradition-eo-prayer/', 'Het Jezusgebed'),

  w('kalender', 'Kerst op 7 januari is toch 25 december', 'Wie de juliaanse kalender volgt, viert gewoon op 25 december. Die kalender loopt nu dertien dagen achter op de onze.', '/artikelen/guide-calendars/', 'Oude en nieuwe kalender'),
  w('kalender', 'Soms vieren Oost en West samen Pasen', 'Dat was zo op 20 april 2025. Op 16 april 2028 valt het weer op dezelfde dag, en daarna in 2031.', '/kalender/#feesten', 'De datum van Pasen'),
  w('kalender', 'Drie keer nieuwjaar', 'Het Byzantijnse kerkjaar begint op 1 september, het Koptische op 11 of 12 september, en het katholieke op de eerste zondag van de Advent.', '/artikelen/guide-church-year/', 'Het kerkelijk jaar'),
  w('kalender', 'Veertig dagen lang een andere groet', 'Na Pasen zeggen orthodoxe christenen niet “hallo” maar “Christus is opgestaan!” Het antwoord is: “Hij is waarlijk opgestaan!”', '/artikelen/tradition-eo-feasts/', 'Pasen en de grote feesten'),
  w('kalender', 'Kleuren vertellen welke tijd het is', 'In de Latijnse Kerk is paars voor Advent en Veertigdagentijd, wit of goud voor Kerstmis en Pasen, rood voor Pinksteren en de martelaren, en groen voor de rest van het jaar.', '/artikelen/tradition-ca-year/', 'Het kerkelijk jaar'),

  w('kerk', '“In de hemel of op aarde?”', 'Volgens een oude kroniek wisten de gezanten van vorst Vladimir het niet meer, nadat ze in Constantinopel de liturgie hadden meegemaakt. Daarna liet het Kievse Rijk zich dopen.', '/artikelen/tradition-eo-liturgy/', 'De Goddelijke Liturgie'),
  w('kerk', 'Een republiek van monniken', 'Op de Athos, een schiereiland in Griekenland, leven al meer dan duizend jaar alleen monniken.', '/artikelen/history-monasticism/', 'De woestijn en de kloosters'),
  w('kerk', 'Het grootste concilie', 'Aan het Tweede Vaticaans Concilie namen rond de 2.500 bisschoppen deel. Bij het eerste, in Nicea in 325, waren het er volgens de overlevering 318.', '/concilies/', 'Alle concilies'),
  w('kerk', 'Bijna duizend jaar excommunicatie', 'De banvloeken van 1054 tussen Rome en Constantinopel werden pas op 7 december 1965 opgeheven.', '/artikelen/history-east-west/', 'Oost en West'),
  w('kerk', 'Een feest voor de iconen', 'Na jaren van strijd kwamen de iconen in 843 voorgoed terug. De Orthodoxe Kerk viert dat elk jaar op de eerste zondag van de Grote Vasten.', '/artikelen/tradition-eo-icons/', 'Over iconen'),

  w('heiligen', 'Zesentachtig jaar trouw', '“Zesentachtig jaar heb ik Hem gediend”, zei Polycarpus toen hij Christus moest afzweren. Hij koos voor de brandstapel.', '/kerkvaders/polycarp/', 'Over Polycarpus'),
  w('heiligen', 'De man met de gouden mond', 'Dat betekent Chrysostomus. Johannes kreeg die naam omdat hij zo goed preekte.', '/kerkvaders/chrysostom/', 'Over Johannes Chrysostomus'),
  w('heiligen', 'De Harp van de Geest', 'Efrem de Syriër legde het geloof uit in liederen. Zijn hymnen worden na meer dan zestienhonderd jaar nog gezongen.', '/kerkvaders/ephrem/', 'Over Efrem'),
  w('heiligen', 'Eén vers veranderde zijn leven', 'Antonius hoorde in de kerk: “Verkoop wat je hebt en geef het aan de armen.” Hij deed het, ging de woestijn in en werd de vader van de monniken.', '/kerkvaders/anthony/', 'Over Antonius'),
  w('heiligen', 'Gedoopt door een andere Kerkvader', 'Augustinus werd gedoopt door Ambrosius, de bisschop van Milaan. Beiden worden nu als Kerkvader geëerd.', '/kerkvaders/ambrose/', 'Over Ambrosius'),

  w('tekens', 'Twaalf punten voor twaalf apostelen', 'Elke arm van een Koptisch kruis eindigt in drie punten, voor de Drie-eenheid. Samen zijn het er twaalf, zoals de apostelen.', '/kerk/#oo', 'De Oriëntaals-Orthodoxe Kerk'),
  w('tekens', 'IC XC NI KA', 'Die letters zie je vaak rond een Byzantijns kruis. Het is Grieks voor “Jezus Christus overwint”.', '/kerk/#eo', 'De Oosters-Orthodoxe Kerk'),
  w('tekens', 'Waarom een vis?', 'Ichthus is Grieks voor vis. De letters zijn ook het begin van “Jezus Christus, Zoon van God, Redder”.', '/artikelen/history-persecutions/', 'De tijd van de martelaren'),
  w('tekens', 'Een wereld die zich opent', 'Op een icoon worden lijnen vaak wijder in de verte, in plaats van smaller. Het lijkt alsof de wereld van de icoon zich naar jou opent.', '/artikelen/tradition-eo-icons/', 'Over iconen'),
  w('tekens', 'Een wand vol heiligen', 'In een Byzantijnse kerk staat voor het altaar de iconostase, een wand met iconen. De middelste deuren heten de Koninklijke Deuren.', '/artikelen/tradition-eo-liturgy/', 'De Goddelijke Liturgie'),
];
