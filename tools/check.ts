/** Self-check of the calendar, the Bible reference parser and the counts in the "Wist je dat?" facts: `npm run check` (Node 22 or newer). */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { epochDay, feasts, orthodoxPascha, status, upcomingFeasts, westernEaster } from '../src/lib/calendar.ts';
import { refParser } from '../src/lib/ref.ts';

const day = (s: string) => { const [y, m, d] = s.split('-').map(Number); return epochDay(y, m, d); };
// Published dates of Easter.
for (const [y, east, west] of [[2024, '2024-05-05', '2024-03-31'], [2025, '2025-04-20', '2025-04-20'], [2026, '2026-04-12', '2026-04-05'], [2027, '2027-05-02', '2027-03-28']] as const) {
  assert.equal(orthodoxPascha(y), day(east));
  assert.equal(westernEaster(y), day(west));
}
assert.equal(upcomingFeasts('EASTERN_ORTHODOX', day('2026-12-24'))[0].day, day('2026-12-25'));
assert.equal(feasts('ORIENTAL_ORTHODOX', day('2027-01-07'))[0].nl, 'Geboorte van Christus');
// The vigil of 7 January 2030 (a Monday) is kept strictly on Friday 4 January; the weekend is an ordinary fast.
assert.equal(status('ORIENTAL_ORTHODOX', day('2030-01-04')).level, 'STRICT');
assert.equal(status('ORIENTAL_ORTHODOX', day('2030-01-05')).level, 'FAST');
assert.equal(status('ORIENTAL_ORTHODOX', day('2027-01-06')).level, 'STRICT');

// The facts of src/lib/weetjes.ts that can be counted.
assert.deepEqual([2025, 2026, 2027, 2028, 2029, 2030, 2031].filter((y) => orthodoxPascha(y) === westernEaster(y)), [2025, 2028, 2031]);
assert.equal(westernEaster(2028), day('2028-04-16'));
const bible = (id: string, ch: number): [number, string][] => JSON.parse(fs.readFileSync(new URL(`../src/data/bible/${id}.json`, import.meta.url), 'utf-8')).chapters.find((c: any) => c.n === ch).verses.filter((v: any) => v[0] > 0);
assert.deepEqual([bible('PSA', 119), bible('PSA', 117), bible('OBA', 1)].map((c) => c.length), [176, 2, 21]);
assert.match(bible('JHN', 11)[34][1], /^Jezus weende\.$/);
assert.ok(bible('EST', 8)[8][1].split(/\s+/).length > 80);
const books = (JSON.parse(fs.readFileSync(new URL('../src/data/books.json', import.meta.url), 'utf-8')) as any[])
  .sort((a, b) => a.order - b.order).map((b) => ({ id: b.id, name: b.name, chapters: Array(Number(b.chapters)).fill(200) }));
const parse = refParser(books);
for (const [q, want] of [['Joh 3:16', 'JHN 3 16'], ['johannes 3', 'JHN 3 0'], ['Joz 1', 'JOS 1 0'], ['Job 2', 'JOB 2 0'], ['1 joh 4:8', '1JN 4 8'], ['Psalm 23', 'PSA 23 0'], ['1 kor 13', '1CO 13 0'], ['Mattheus 5:3', 'MAT 5 3'], ['Mt 5', 'MAT 5 0'], ['Hebr 11', 'HEB 11 0'], ['Rom. 8:28', 'ROM 8 28'], ['Psalm 200', '']] as const) {
  const r = parse(q);
  assert.equal(r ? `${books[r[0]].id} ${r[1]} ${r[2]}` : '', want, q);
}
console.log('Kalender, bijbelplaatsen en weetjes kloppen.');
