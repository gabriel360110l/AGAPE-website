export const FATHER_GROUPS: Record<string, string> = {
  APOSTOLIC: 'Apostolische Vaders',
  EARLY: 'Vroege Vaders en apologeten',
  NICENE: 'De tijd van Nicea',
  DESERT: 'Woestijnvaders',
  CAPPADOCIAN: 'De Cappadociërs',
  SYRIAC: 'Syrische Vaders',
  ANTIOCHENE: 'School van Antiochië',
  ALEXANDRIAN: 'School van Alexandrië',
  LATIN: 'Latijnse Vaders',
  BYZANTINE: 'Byzantijnse Vaders',
  ARMENIAN: 'Armeense Vaders',
};
export const SAINT_GROUPS: Record<string, string> = {
  BIBLICAL: 'Bijbelse heiligen',
  APOSTLES: 'Apostelen',
  MARTYRS: 'Martelaren',
  HIERARCHS: 'Hiërarchen',
  MONASTICS: 'Monniken en nonnen',
  RIGHTEOUS: 'Rechtvaardigen',
  ENLIGHTENERS: 'Verlichters van de volken',
};
export const asList = (v: unknown): string[] => (Array.isArray(v) ? v : v ? [String(v)] : []);
