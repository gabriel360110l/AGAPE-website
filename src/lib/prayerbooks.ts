import eo from '../data/prayers_eo.json';
import oo from '../data/prayers_oo.json';
import ca from '../data/prayers_ca.json';
import { byId, type Tradition } from './traditions';

export const PRAYER_BOOKS = [
  { slug: 'horologion', tradition: 'EASTERN_ORTHODOX' as Tradition, data: eo as any, image: '/backgrounds/photo_russian_orthodox_iconostasis_deventer.jpg' },
  { slug: 'agpeya', tradition: 'ORIENTAL_ORTHODOX' as Tradition, data: oo as any, image: '/backgrounds/art_sanctuary.jpg' },
  { slug: 'getijdengebed', tradition: 'CATHOLIC' as Tradition, data: ca as any, image: '/backgrounds/photo_st_marys_cathedral_nave_edinburgh.jpg' },
].map((b) => ({ ...b, info: byId(b.tradition) }));
