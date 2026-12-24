/** Real numbers from the content in src/data, so the text on the site never drifts from the app. */
import books from '../data/books.json';
import councils from '../data/councils.json';
import church from '../data/church.json';
import saints from '../data/saints.json';

/** The Greek additions to Esther and Daniel are listed apart on the Bible page, but belong to those two books. */
const ADDITIONS = ['ESG', 'S3Y', 'SUS', 'BEL'];
const real = books.filter((b) => !ADDITIONS.includes(b.id));
export const bookCount = (tradition: string) => real.filter((b) => b.traditions.includes(tradition)).length;

export const facts = {
  books: real.length,
  councils: councils.length,
  fathers: church.fathers.length,
  saints: saints.length,
  articles: church.articles.length,
};
