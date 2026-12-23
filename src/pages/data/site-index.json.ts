/** The list behind the site search (components/Search.astro): one entry per page a visitor may look for. */
import books from '../../data/books.json';
import church from '../../data/church.json';
import councils from '../../data/councils.json';
import extra from '../../data/prayers_extra.json';
import saints from '../../data/saints.json';
import { NAV } from '../../lib/nav';
import { PRAYER_BOOKS } from '../../lib/prayerbooks';
import { byId } from '../../lib/traditions';

const files = import.meta.glob('../../data/bible/*.json', { eager: true }) as Record<string, any>;
const byBook = Object.fromEntries(Object.values(files).map((f: any) => [f.id, f]));

export function GET() {
  const list = [...books].sort((a, b) => a.order - b.order).filter((b) => byBook[b.id]);
  const names = (ids: string[]) => ids.map((id) => byId(id).name).join(', ');
  const items = [
    ...NAV.flatMap((g) => g.links).map((l) => ({ t: 'info', n: l.label, s: l.note, u: l.href })),
    ...list.map((b) => ({ t: 'bible', n: b.name, s: `Bijbelboek · ${byBook[b.id].chapters.length} ${byBook[b.id].chapters.length === 1 ? 'hoofdstuk' : 'hoofdstukken'}`, u: `/bijbel/${b.id.toLowerCase()}/${byBook[b.id].chapters[0].n}/` })),
    ...PRAYER_BOOKS.flatMap((b) => [...b.data.hours, ...b.data.extras].map((h: any) => ({ t: 'candle', n: h.name, s: [b.data.book, h.time, h.subtitle].filter(Boolean).join(' · '), u: `/gebed/${b.slug}/${h.id}/` }))),
    ...extra.map((p: any) => ({ t: 'candle', n: p.title, s: `Gebed · ${names(p.traditions)}`, u: `/gebed/#${p.id}` })),
    ...saints.map((s: any) => ({ t: 'saint', n: s.name, s: ['Heilige', s.title, s.lived].filter(Boolean).join(' · '), u: `/heiligen/${s.id}/` })),
    ...church.fathers.map((f: any) => ({ t: 'father', n: f.name, s: `Kerkvader · ${f.era} · ${f.place}`, u: `/kerkvaders/${f.id}/` })),
    ...councils.map((c: any) => ({ t: 'council', n: c.name, s: `Concilie · ${c.year}`, u: `/concilies/${c.id}/` })),
    ...church.articles.map((a: any) => ({ t: 'article', n: a.title, s: `Artikel · ${a.traditions.length < 3 ? names(a.traditions) + ' · ' : ''}${a.summary}`, u: `/artikelen/${a.id}/` })),
  ];
  return new Response(JSON.stringify({ books: list.map((b) => ({ id: b.id, name: b.name, chapters: byBook[b.id].chapters.map((c: any) => c.verses.length) })), items }));
}
