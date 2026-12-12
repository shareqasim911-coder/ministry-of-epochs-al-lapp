export interface DailyFactEntry {
  id: string;
  category: 'Border Oddity' | 'Cartography' | 'History' | 'Global Geography';
  title: string;
  fact: string;
  whyItMatters: string;
  relatedCountryCode: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface GeographyMystery {
  id: string;
  title: string;
  clues: string[];
  answerCountryCode: string;
  answerCountryName: string;
  explanation: string;
  sourceLabel: string;
}

export interface GlobalConnectionItem {
  id: string;
  title: string;
  countryA: string;
  countryB: string;
  theme: 'Trade & Corridors' | 'Science & History' | 'Language & Culture' | 'Water & Climate';
  summary: string;
  sourceLabel: string;
}

export const DAILY_DISCOVERIES: DailyFactEntry[] = [
  {
    id: 'disc-baerle',
    category: 'Border Oddity',
    title: 'The Town Split Across 26 Enclave Parcels',
    fact: 'Baarle-Hertog (Belgium) and Baarle-Nassau (Netherlands) interweave 22 Belgian enclaves inside the Netherlands and counter-enclaves within them—some running straight through living rooms.',
    whyItMatters: 'Medieval feudal land deeds were never consolidated into a smooth line, creating one of Europe’s most intricate surviving borders.',
    relatedCountryCode: 'BEL',
    sourceLabel: 'Municipality of Baarle / Britannica',
    sourceUrl: 'https://www.britannica.com/',
  },
  {
    id: 'disc-pheasant-island',
    category: 'Border Oddity',
    title: 'An Island That Changes Countries Every Six Months',
    fact: 'Pheasant Island (Île des Faisans / Isla de los Faisanes) in the Bidasoa River alternates sovereignty between France and Spain every six months under the 1659 Treaty of the Pyrenees.',
    whyItMatters: 'It is the world’s oldest surviving condominium—shared territorial administration designed to neutralize frontier rivalry.',
    relatedCountryCode: 'ESP',
    sourceLabel: 'Treaty of the Pyrenees (1659)',
    sourceUrl: 'https://www.britannica.com/',
  },
  {
    id: 'disc-kaliningrad-antipode',
    category: 'Global Geography',
    title: 'China’s One Time Zone Meets Afghanistan’s Half-Hour Jump',
    fact: 'Crossing the narrow 76 km Wakhan Corridor border from China (UTC+8) into Afghanistan (UTC+4:30) is the largest single terrestrial time-zone jump on Earth: 3 hours and 30 minutes.',
    whyItMatters: 'Time zones reflect political centralization just as much as solar longitude.',
    relatedCountryCode: 'AFG',
    sourceLabel: 'IANA Time Zone Database',
    sourceUrl: 'https://www.iana.org/time-zones',
  },
  {
    id: 'disc-egypt-bir-tawil',
    category: 'Cartography',
    title: 'Why Map Projections Distort Africa’s True Scale',
    fact: 'On standard Web Mercator maps, Greenland looks roughly the size of Africa, even though Africa (30.37 million km²) is about 14 times larger than Greenland (2.16 million km²).',
    whyItMatters: 'Using equal-area or Natural Earth projections helps researchers compare continental scale honestly without polar stretching.',
    relatedCountryCode: 'COD',
    sourceLabel: 'Natural Earth Projection Reference',
    sourceUrl: 'https://www.naturalearthdata.com/',
  },
  {
    id: 'disc-malacca-strait',
    category: 'Global Geography',
    title: 'One Narrow Strait Linking Two Oceans',
    fact: 'The Strait of Malacca narrows to roughly 2.8 km at the Phillips Channel near Singapore, yet serves as a primary maritime artery between the Indian and Pacific Oceans.',
    whyItMatters: 'Geographic chokepoints have shaped empires from Srivijaya to modern global supply chains.',
    relatedCountryCode: 'SGP',
    sourceLabel: 'UNCTAD Maritime Transport',
    sourceUrl: 'https://unctad.org/',
  },
];

export const GEOGRAPHY_MYSTERIES: GeographyMystery[] = [
  {
    id: 'mys-oman',
    title: 'The Divided Exclave on the Strait of Hormuz',
    clues: [
      'Clue 1: This country’s main territory lies on the southeastern Arabian Peninsula.',
      'Clue 2: A detached northern peninsula of this country overlooks the Strait of Hormuz.',
      'Clue 3: It also contains Madha—an exclave completely surrounded by the UAE—which itself surrounds a UAE counter-enclave (Nahwa).',
    ],
    answerCountryCode: 'OMN',
    answerCountryName: 'Oman',
    explanation: 'Oman’s Musandam Governorate forms an exclave guarding the southern shore of the Strait of Hormuz, alongside the nested Madha/Nahwa enclaves.',
    sourceLabel: 'Natural Earth / Britannica',
  },
  {
    id: 'mys-lesotho',
    title: 'The Kingdom Entirely Above 1,000 Meters',
    clues: [
      'Clue 1: It is completely landlocked inside a single neighboring country.',
      'Clue 2: Every square kilometer of this country sits above 1,400 meters in elevation—the highest lowest-point of any nation on Earth.',
      'Clue 3: Its capital is Maseru.',
    ],
    answerCountryCode: 'LSO',
    answerCountryName: 'Lesotho',
    explanation: 'Surrounded entirely by South Africa, the Kingdom of Lesotho’s lowest point is 1,400 meters above sea level.',
    sourceLabel: 'Encyclopaedia Britannica',
  },
  {
    id: 'mys-ecuador',
    title: 'Where the Equator Meets Galápagos & the Andes',
    clues: [
      'Clue 1: Named directly for the geographic circle that crosses it.',
      'Clue 2: Its summit of Mount Chimborazo is the point on Earth’s surface farthest from the planet’s center due to the equatorial bulge.',
      'Clue 3: Its Pacific archipelago inspired Darwin’s work on natural selection.',
    ],
    answerCountryCode: 'ECU',
    answerCountryName: 'Ecuador',
    explanation: 'Ecuador spans the Andes, the Amazon basin, and the Galápagos Islands along the Equator.',
    sourceLabel: 'NASA / NOAA Geodesy',
  },
];

export const GLOBAL_CONNECTIONS: GlobalConnectionItem[] = [
  {
    id: 'conn-silk-road',
    title: 'Samarkand to Venice: Paper, Compass & Silk Corridors',
    countryA: 'UZB',
    countryB: 'ITA',
    theme: 'Trade & Corridors',
    summary: 'Overland Silk Road oases in Central Asia transmitted paper-making, astronomy tables, and textiles between East Asia and Mediterranean merchant republics.',
    sourceLabel: 'UNESCO Silk Roads Programme',
  },
  {
    id: 'conn-nile-basin',
    title: 'Shared Waters: Ethiopian Highlands to the Nile Delta',
    countryA: 'ETH',
    countryB: 'EGY',
    theme: 'Water & Climate',
    summary: 'Over 80% of the Nile’s floodwater entering Egypt originates via the Blue Nile and Atbara rivers in the Ethiopian highlands, tying regional climate and diplomacy together.',
    sourceLabel: 'Nile Basin Initiative',
  },
  {
    id: 'conn-lusophone',
    title: 'Atlantic Linguistic Bridge: Lisbon to Brasília & Luanda',
    countryA: 'PRT',
    countryB: 'BRA',
    theme: 'Language & Culture',
    summary: 'Maritime navigation in the 15th–16th centuries linked Portugal, Brazil, Angola, and Mozambique into an interconnected Portuguese-speaking Atlantic world.',
    sourceLabel: 'CPLP Historical Overview',
  },
  {
    id: 'conn-gutenberg-science',
    title: 'Astronomical Instruments: Baghdad to Toledo & Nuremberg',
    countryA: 'IRQ',
    countryB: 'ESP',
    theme: 'Science & History',
    summary: 'Medieval Arabic astronomical tables and astrolabe treatises compiled in Baghdad were translated in 12th-century Toledo, accelerating European cartography and navigation.',
    sourceLabel: 'British Library',
  },
];

export function getDayOfYearIndex(total: number): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const day = Math.floor(diff / 86400000);
  return day % Math.max(1, total);
}
