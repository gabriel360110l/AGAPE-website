/** Real numbers from the content in src/data, so the text on the site never drifts from the app. */
import books from '../data/books.json';
import councils from '../data/councils.json';
import church from '../data/church.json';
import saints from '../data/saints.json';
import plans from '../data/plans.json';

export const facts = {
  books: books.length,
  councils: councils.length,
  fathers: church.fathers.length,
  saints: saints.length,
  plans: plans.length,
  articles: church.articles.length,
};
