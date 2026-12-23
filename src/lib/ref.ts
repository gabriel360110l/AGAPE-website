/** Finds a Bible reference typed by a visitor: "Joh 3:16", "1 kor 13", "Psalm 23", or the code "JHN.3.16". */
export interface RefBook { id: string; name: string; chapters: number[] }

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const ALIAS: Record<string, string> = { mt: 'MAT', mk: 'MRK', mc: 'MRK', lk: 'LUK', lc: 'LUK', jh: 'JHN', hd: 'ACT', op: 'REV', opb: 'REV', ps: 'PSA', jo: 'JHN', hgl: 'SNG' };

export function refParser(books: RefBook[]) {
  const normNames = books.map((b) => norm(b.name));
  const findBook = (q: string) => {
    const k = norm(q);
    if (!k) return -1;
    const byId = books.findIndex((b) => b.id === q.trim().toUpperCase());
    if (byId >= 0) return byId;
    if (ALIAS[k]) return books.findIndex((b) => b.id === ALIAS[k]);
    const exact = normNames.indexOf(k);
    if (exact >= 0) return exact;
    // The plain start of a name first ("Joh"), only then a spelling that differs in an h ("Mattheus", "Korinthiers").
    const plain = normNames.findIndex((n) => n.startsWith(k));
    return plain >= 0 ? plain : normNames.findIndex((n) => n.replace(/h/g, '').startsWith(k.replace(/h/g, '')));
  };
  /** [book index, chapter, verse (0 = whole chapter)], or null. */
  return (q: string): [number, number, number] | null => {
    const m = q.trim().match(/^([1-3]?\s*[a-zA-Zà-ÿ][a-zA-Zà-ÿ.\s]*?)\s*(\d+)?\s*(?:[:.,\s]\s*(\d+))?\s*$/);
    if (!m) return null;
    const b = findBook(m[1]);
    if (b < 0) return null;
    const c = Number(m[2] || 1), v = Number(m[3] || 0);
    if (c > books[b].chapters.length || v > books[b].chapters[c - 1]) return null;
    return [b, c, v];
  };
}
