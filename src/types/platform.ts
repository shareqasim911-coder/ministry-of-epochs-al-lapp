export type MapTheme = 'atlas' | 'parchment' | 'midnight';
export type UITheme = 'navy-gold' | 'reading-light';

export interface CountryRecord {
  cca2: string;
  cca3: string;
  ccn3: string;
  name: string;
  officialName: string;
  flagSvg: string;
  flagPng: string;
  flagAlt: string;
  capital: string[];
  region: string;
  subregion: string;
  continents: string[];
  population: number | null;
  area: number | null;
  density: number | null;
  currencies: string[];
  languages: string[];
  timezones: string[];
  borders: string[];
  latlng: [number, number];
}

export interface IndicatorPoint {
  year: number;
  value: number;
}

export interface CountryIndicatorSeries {
  indicator: string;
  label: string;
  unit: string;
  latestValue: number | null;
  latestYear: number | null;
  series: IndicatorPoint[];
  source: string;
  sourceUrl: string;
}

export interface ExplorerRow {
  cca3: string;
  name: string;
  region: string;
  continent: string;
  flagPng: string;
  year: number;
  value: number;
}

export interface NewsArticleItem {
  title: string;
  url: string;
  domain: string;
  seendate: string;
  socialimage: string;
  sourcecountry: string;
}

export type TimelineEra =
  | 'Ancient'
  | 'Medieval'
  | 'Empires'
  | 'Colonialism'
  | 'World Wars'
  | 'Cold War'
  | 'Independence Movements'
  | 'Modern Geopolitics'
  | 'Scientific Discoveries';

export interface HistoricalEvent {
  id: string;
  title: string;
  year: number;
  yearLabel: string;
  monthDay?: string; // MM-DD for This Day in History
  century: string;
  era: TimelineEra;
  region: string;
  summary: string;
  details: string;
  connections: string[];
  relatedCountryCodes: string[];
  coordinates?: [number, number]; // [lng, lat]
  sources: { label: string; url: string }[];
}

export interface QuizQuestion {
  id: string;
  category: 'Geography' | 'Capitals' | 'Flags' | 'World History' | 'Map Challenge';
  difficulty: 'beginner' | 'intermediate' | 'scholar';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceLabel: string;
  targetCountryCode?: string;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  preferredMapTheme: MapTheme;
  preferredContinent?: string;
}

export interface SavedArticleRecord {
  ownerId: string;
  articleId: string;
  title: string;
  url: string;
  category: string;
  notes?: string;
}

export interface FavoriteCountryRecord {
  ownerId: string;
  countryCode: string;
  countryName: string;
  region: string;
}

export interface BookmarkedEventRecord {
  ownerId: string;
  eventId: string;
  title: string;
  era: string;
  yearLabel: string;
}

export interface SavedComparisonRecord {
  id?: string;
  ownerId: string;
  title: string;
  countryCodes: string[];
  indicators: string[];
}

export interface QuizResultRecord {
  id?: string;
  ownerId: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'scholar';
  score: number;
  total: number;
  mode: 'standard' | 'daily' | 'map';
}
