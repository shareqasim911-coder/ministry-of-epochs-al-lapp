// Verified Ministry of Epochs story regions mapped to search queries (coordinates resolved live via Google Maps Places API New)
export interface MapStoryDestination {
  id: string;
  label: string;
  searchQuery: string;
  episodeTitle: string;
  category: string;
  summary: string;
  ytId: string;
  ytUrl: string;
  articleUrl: string;
}

export const MAP_STORY_DESTINATIONS: MapStoryDestination[] = [
  {
    id: 'nile-egypt',
    label: 'Nile Delta, Egypt',
    searchQuery: 'Nile Delta, Egypt',
    episodeTitle: 'Why Is 95% of Egypt Empty? The Nile Explained',
    category: 'Borders & Maps · Geopolitics',
    summary:
      'Egypt’s population and agriculture cluster tightly along the Nile Valley and Delta corridor while surrounding deserts remain sparsely settled.',
    ytId: 'BKIZamXxepA',
    ytUrl: 'https://www.youtube.com/watch?v=BKIZamXxepA',
    articleUrl:
      'https://ministryofepochs.wordpress.com/2026/11/22/why-is-egypt-empty-nile-desert-geography/',
  },
  {
    id: 'antikythera',
    label: 'Antikythera, Greece',
    searchQuery: 'Antikythera, Greece',
    episodeTitle: 'The 2,000-Year-Old Computer That Shouldn’t Exist',
    category: 'World History',
    summary:
      'Recovered from an ancient shipwreck near the island of Antikythera, the bronze geared mechanism modelled astronomical cycles over two millennia ago.',
    ytId: 'Wunk_z4nQE0',
    ytUrl: 'https://www.youtube.com/watch?v=Wunk_z4nQE0',
    articleUrl:
      'https://ministryofepochs.wordpress.com/2026/11/22/antikythera-mechanism-ancient-astronomical-computer/',
  },
  {
    id: 'french-guiana',
    label: 'French Guiana',
    searchQuery: 'French Guiana',
    episodeTitle: 'Why France is Secretly a Superpower',
    category: 'Geopolitics · World History',
    summary:
      'France’s strategic reach extends far beyond mainland Europe through overseas departments like French Guiana and maritime territories worldwide.',
    ytId: 'LLP3P1N-Ek8',
    ytUrl: 'https://www.youtube.com/watch?v=LLP3P1N-Ek8',
    articleUrl:
      'https://ministryofepochs.wordpress.com/2026/11/06/france-geography-global-reach/',
  },
  {
    id: 'strait-hormuz',
    label: 'Strait of Hormuz',
    searchQuery: 'Strait of Hormuz',
    episodeTitle: 'The Strait of Hormuz: Why a Narrow Passage Matters to the World Economy',
    category: 'Borders & Maps · Geopolitics',
    summary:
      'A narrow maritime chokepoint carrying a major share of global seaborne oil and liquefied natural gas.',
    ytId: '3Jed6shwn9w',
    ytUrl: 'https://www.youtube.com/watch?v=3Jed6shwn9w',
    articleUrl:
      'https://ministryofepochs.wordpress.com/2026/11/06/strait-of-hormuz-global-oil-shipping-chokepoint/',
  },
  {
    id: 'berlin-1884',
    label: 'Berlin, Germany',
    searchQuery: 'Berlin, Germany',
    episodeTitle: 'The Berlin Conference: How European Diplomacy Accelerated the Scramble for Africa',
    category: 'Borders & Maps · World History',
    summary:
      'Site of the 1884–1885 conference whose diplomatic rules helped accelerate colonial partition across the African continent.',
    ytId: '29vQ5LtUwNU',
    ytUrl: 'https://www.youtube.com/watch?v=29vQ5LtUwNU',
    articleUrl:
      'https://ministryofepochs.wordpress.com/2026/11/06/berlin-conference-scramble-for-africa/',
  },
  {
    id: 'uzbekistan',
    label: 'Uzbekistan',
    searchQuery: 'Uzbekistan',
    episodeTitle: 'Doubly Landlocked: The Two Countries Surrounded by Landlocked States',
    category: 'Borders & Maps',
    summary:
      'Alongside Liechtenstein, Uzbekistan is one of the world’s two doubly landlocked countries—requiring at least two border crossings to reach an open ocean.',
    ytId: 'tlpbG4sHbVM',
    ytUrl: 'https://www.youtube.com/watch?v=tlpbG4sHbVM',
    articleUrl:
      'https://ministryofepochs.wordpress.com/2026/11/06/doubly-landlocked-countries-uzbekistan-liechtenstein/',
  },
  {
    id: 'mongolia',
    label: 'Mongolia',
    searchQuery: 'Mongolia',
    episodeTitle: 'Mongolia Between Russia and China: Geography of a Landlocked State',
    category: 'Geopolitics',
    summary:
      'Bordered solely by Russia and China, Mongolia’s geographic position shapes its trade corridors, diplomacy, and strategic choices.',
    ytId: 'qippvneWQdQ',
    ytUrl: 'https://www.youtube.com/watch?v=qippvneWQdQ',
    articleUrl:
      'https://ministryofepochs.wordpress.com/2026/11/06/mongolia-between-russia-china-geography/',
  },
  {
    id: 'alaska',
    label: 'Alaska, USA',
    searchQuery: 'Alaska, United States',
    episodeTitle: 'The Alaska Purchase: Why the United States Paid $7.2 Million in 1867',
    category: 'Geopolitics · World History',
    summary:
      'Purchased from the Russian Empire in 1867 for less than two cents per acre, transforming North American and Arctic geography.',
    ytId: 'r0aYGdigdL8',
    ytUrl: 'https://www.youtube.com/watch?v=r0aYGdigdL8',
    articleUrl:
      'https://ministryofepochs.wordpress.com/2026/11/06/alaska-purchase-1867-sewards-folly/',
  },
];
