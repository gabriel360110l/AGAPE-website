/** Lower case without accents, to compare what a visitor types with the names on the site. */
export const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
