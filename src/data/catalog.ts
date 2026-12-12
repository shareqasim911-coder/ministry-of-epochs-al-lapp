// Verified catalog sourced directly from ministryofepochs.wordpress.com and @MinistryofEpochs
export interface BrandLinks {
  website: string;
  youtube: string;
  youtubeVideos: string;
  youtubeShorts: string;
  youtubeSubscribe: string;
  instagram: string;
  facebook: string;
  email: string;
  wordpressArticles: string;
  wordpressAbout: string;
  wordpressContact: string;
  wordpressResearch: string;
  wordpressMaps: string;
}

export const BRAND_INFO = {
  name: "Ministry of Epochs",
  tagline: "The world is stranger than you think.",
  pillars: ["History", "Geopolitics", "Borders & Maps", "The Future"] as const,
  logoSrc: "/logo-emblem.png",
  rawLogoSrc: "/assets/aistudio/channels4_profile_8e669dcb.jpg",
  welcomeLead:
    "Discover the hidden stories behind borders, empires, countries and global power. Start with a video, then explore the history, geography and evidence behind it.",
  about: {
    intro:
      "Ministry of Epochs explores the stories behind the world’s borders, empires, conflicts, geography and turning points. We use maps, timelines and accessible storytelling to make complicated history easier to understand—without losing the details that matter.",
    mission:
      "We aim to separate established facts from interpretation, use credible sources and explain when a claim is disputed or uncertain.",
    vision:
      "Every channel upload is paired with a companion article, with links to maps, archives and further reading so curious viewers can follow the evidence beyond the screen.",
    whatWeExplore:
      "World history, empires, borders, geopolitics, geography, country facts and the forces shaping the future."
  },
  counts: {
    documentaries: 3,
    companionArticles: 52,
    shortsInArchive: 49
  }
};

export const BRAND_LINKS: BrandLinks = {
  website: "https://ministryofepochs.wordpress.com/",
  youtube: "https://www.youtube.com/@MinistryofEpochs",
  youtubeVideos: "https://www.youtube.com/@MinistryofEpochs/videos",
  youtubeShorts: "https://www.youtube.com/@MinistryofEpochs/shorts",
  youtubeSubscribe: "https://www.youtube.com/@MinistryofEpochs?sub_confirmation=1",
  instagram: "https://www.instagram.com/ministryofepochs/",
  facebook: "https://www.facebook.com/profile.php?id=61595507669872",
  email: "contact.epochs@gmail.com",
  wordpressArticles: "https://ministryofepochs.wordpress.com/articles/",
  wordpressAbout: "https://ministryofepochs.wordpress.com/about/",
  wordpressContact: "https://ministryofepochs.wordpress.com/contact/",
  wordpressResearch: "https://ministryofepochs.wordpress.com/research/",
  wordpressMaps: "https://ministryofepochs.wordpress.com/maps/"
};

export interface VideoDocumentary {
  id: string;
  title: string;
  date: string;
  seriesLabel: string;
  summary: string;
  ytId: string;
  ytUrl: string;
  articleUrl: string;
  categories: string[];
}

export interface CatalogEntry {
  id: number;
  date: string;
  title: string;
  shortTitle: string;
  url: string;
  excerpt: string;
  featuredImage?: string;
  categories: string[];
  ytId: string;
  ytUrl: string;
  isShort: boolean;
}

export interface ResearchReferenceGroup {
  title: string;
  links: { label: string; url: string }[];
}

export const RESEARCH_REFERENCES: ResearchReferenceGroup[] = [
  {
    title: "Archives & primary sources",
    links: [
      { label: "Library of Congress", url: "https://www.loc.gov/" },
      { label: "The National Archives", url: "https://www.nationalarchives.gov.uk/" },
      { label: "British Library", url: "https://www.bl.uk/" }
    ]
  },
  {
    title: "History & scholarship",
    links: [
      { label: "Encyclopaedia Britannica", url: "https://www.britannica.com/" },
      { label: "Oxford Academic", url: "https://academic.oup.com/" },
      { label: "JSTOR", url: "https://www.jstor.org/" }
    ]
  },
  {
    title: "Maps & geographic data",
    links: [
      { label: "Natural Earth", url: "https://www.naturalearthdata.com/" },
      { label: "OpenStreetMap", url: "https://www.openstreetmap.org/" },
      { label: "UN Geospatial", url: "https://www.un.org/geospatial/" }
    ]
  },
  {
    title: "Statistics & development",
    links: [
      { label: "World Bank Open Data", url: "https://data.worldbank.org/" },
      { label: "UN Data", url: "https://data.un.org/" },
      { label: "IMF Data", url: "https://www.imf.org/en/Data" }
    ]
  }
];

export const FEATURED_VIDEOS: VideoDocumentary[] = [
  {
    "id": "egypt-nile",
    "title": "Why Is 95% of Egypt Empty? The Nile Explained",
    "date": "2026-11-22",
    "seriesLabel": "Part 1 · Egypt series",
    "summary": "Part 1 explores why Egypt’s population and agriculture are concentrated along the Nile Valley and Delta, while vast desert regions remain sparsely populated.",
    "ytId": "BKIZamXxepA",
    "ytUrl": "https://www.youtube.com/watch?v=BKIZamXxepA",
    "articleUrl": "https://ministryofepochs.wordpress.com/2026/11/22/why-is-egypt-empty-nile-desert-geography/",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ]
  },
  {
    "id": "antikythera",
    "title": "The 2,000-Year-Old Computer That Shouldn’t Exist",
    "date": "2026-11-22",
    "seriesLabel": "Featured documentary",
    "summary": "Recovered from a shipwreck near Greece, the Antikythera Mechanism used intricate bronze gears to model astronomical cycles more than two millennia ago.",
    "ytId": "Wunk_z4nQE0",
    "ytUrl": "https://www.youtube.com/watch?v=Wunk_z4nQE0",
    "articleUrl": "https://ministryofepochs.wordpress.com/2026/11/22/antikythera-mechanism-ancient-astronomical-computer/",
    "categories": [
      "World History"
    ]
  },
  {
    "id": "france-superpower",
    "title": "Why France is Secretly a Superpower",
    "date": "2026-07-31",
    "seriesLabel": "Featured documentary",
    "summary": "Explore the overseas territories, strategic geography, maritime access and historical reach behind France’s global position.",
    "ytId": "LLP3P1N-Ek8",
    "ytUrl": "https://www.youtube.com/watch?v=LLP3P1N-Ek8",
    "articleUrl": "https://ministryofepochs.wordpress.com/2026/11/06/france-geography-global-reach/",
    "categories": [
      "Geopolitics",
      "World History"
    ]
  }
];

export const CATALOG_ARTICLES: CatalogEntry[] = [
  {
    "id": 182,
    "date": "2026-11-22",
    "title": "Why Is 95% of Egypt’s Population Concentrated Along the Nile? (Short)",
    "shortTitle": "Why Is 95% of Egypt’s Population Concentrated Along the Nile?",
    "url": "https://ministryofepochs.wordpress.com/2026/11/22/egypt-nile-population-concentration-short/",
    "excerpt": "A quick look at why Egypt’s population clusters around the Nile Valley and Delta—and why the surrounding desert is so sparsely settled.",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ],
    "ytId": "QLhMvPx7FlQ",
    "ytUrl": "https://www.youtube.com/watch?v=QLhMvPx7FlQ",
    "isShort": true
  },
  {
    "id": 181,
    "date": "2026-11-22",
    "title": "The 2,000-Year-Old Computer That Shouldn’t Exist",
    "shortTitle": "The 2,000-Year-Old Computer That Shouldn’t Exist",
    "url": "https://ministryofepochs.wordpress.com/2026/11/22/antikythera-mechanism-ancient-astronomical-computer/",
    "excerpt": "Recovered from a shipwreck near Greece, the Antikythera Mechanism used intricate bronze gears to model astronomical cycles more than two millennia ago.",
    "categories": [
      "World History"
    ],
    "ytId": "Wunk_z4nQE0",
    "ytUrl": "https://www.youtube.com/watch?v=Wunk_z4nQE0",
    "isShort": false
  },
  {
    "id": 180,
    "date": "2026-11-22",
    "title": "Why Is 95% of Egypt’s Population Concentrated Along the Nile?",
    "shortTitle": "Why Is 95% of Egypt’s Population Concentrated Along the Nile?",
    "url": "https://ministryofepochs.wordpress.com/2026/11/22/why-is-egypt-empty-nile-desert-geography/",
    "excerpt": "Egypt’s population is concentrated in a narrow green corridor beside the Nile. Discover how rainfall, desert geography and the river shaped where people live.",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ],
    "ytId": "BKIZamXxepA",
    "ytUrl": "https://www.youtube.com/watch?v=BKIZamXxepA",
    "isShort": false
  },
  {
    "id": 90,
    "date": "2026-11-06",
    "title": "How the United States Expanded: Louisiana, Florida, Texas, California and Alaska",
    "shortTitle": "How the United States expanded",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/united-states-territorial-expansion-history/",
    "excerpt": "The modern U.S. map was shaped by purchases, treaties, annexation and war. Explore five turning points in American territorial expansion.",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ],
    "ytId": "22UVOSE_irU",
    "ytUrl": "https://www.youtube.com/watch?v=22UVOSE_irU",
    "isShort": true
  },
  {
    "id": 89,
    "date": "2026-11-06",
    "title": "India’s Hidden Map, Part Three: Hyderabad, Goa, Sikkim and Kashmir",
    "shortTitle": "India’s hidden regions",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/india-hidden-map-part-three-hyderabad-goa-sikkim-kashmir/",
    "excerpt": "Four regional histories reveal the complex formation of modern India: Hyderabad’s integration, Portuguese Goa, Sikkim’s 1975 merger and the continuing Kashmir dispute.",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ],
    "ytId": "SZLRl-ETz2o",
    "ytUrl": "https://www.youtube.com/watch?v=SZLRl-ETz2o",
    "isShort": true
  },
  {
    "id": 88,
    "date": "2026-11-06",
    "title": "Three Country Comparisons: Why a Surprising Statistic Needs Context",
    "shortTitle": "Three country comparisons",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/three-mind-blowing-country-comparisons/",
    "excerpt": "Airports, population and happiness rankings can make striking comparisons, but each statistic must be read in its proper context.",
    "categories": [
      "World History"
    ],
    "ytId": "Da358WBs-eE",
    "ytUrl": "https://www.youtube.com/watch?v=Da358WBs-eE",
    "isShort": true
  },
  {
    "id": 87,
    "date": "2026-11-06",
    "title": "Seven Countries Ending in -stan: The Persian Root Behind the Suffix",
    "shortTitle": "Seven countries ending in -stan",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/seven-countries-stan-suffix-persian-origin/",
    "excerpt": "The suffix -stan is associated with the Persian word for a place or land. Explore how it appears in country names across Central and South Asia.",
    "categories": [
      "World History"
    ],
    "ytId": "xp6ecJnnTB4",
    "ytUrl": "https://www.youtube.com/watch?v=xp6ecJnnTB4",
    "isShort": true
  },
  {
    "id": 86,
    "date": "2026-11-06",
    "title": "The U.S. vs Bhutan: Military Power Is More Than a Budget",
    "shortTitle": "The U.S. vs Bhutan",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/us-bhutan-military-comparison/",
    "excerpt": "Military budgets, standing armies, geography and alliances shape national defence in very different ways. Explore why a simple strongest-versus-weakest ranking is incomplete.",
    "categories": [
      "Geopolitics"
    ],
    "ytId": "iA-1FqED14E",
    "ytUrl": "https://www.youtube.com/watch?v=iA-1FqED14E",
    "isShort": true
  },
  {
    "id": 85,
    "date": "2026-11-06",
    "title": "Japan, France, the United States and Bhutan: Why Country Rankings Surprise Us",
    "shortTitle": "Surprising country comparisons",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/japan-france-usa-bhutan-country-comparisons/",
    "excerpt": "A careful look at country comparisons involving sleep, billionaires, life expectancy and coffee—why rankings need definitions and comparable years.",
    "categories": [
      "World History"
    ],
    "ytId": "pQIYdATW7lE",
    "ytUrl": "https://www.youtube.com/watch?v=pQIYdATW7lE",
    "isShort": true
  },
  {
    "id": 84,
    "date": "2026-11-06",
    "title": "Doubly Landlocked: The Two Countries Surrounded by Landlocked States",
    "shortTitle": "The two doubly landlocked countries",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/doubly-landlocked-countries-uzbekistan-liechtenstein/",
    "excerpt": "Uzbekistan and Liechtenstein are the two doubly landlocked countries: reaching an ocean requires crossing at least two national borders.",
    "categories": [
      "Borders & Maps"
    ],
    "ytId": "tlpbG4sHbVM",
    "ytUrl": "https://www.youtube.com/watch?v=tlpbG4sHbVM",
    "isShort": true
  },
  {
    "id": 83,
    "date": "2026-11-06",
    "title": "The “Land Grab” Debate: Territorial Claims, Political Rhetoric and Maps",
    "shortTitle": "The modern land-grab debate",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/modern-territorial-claims-political-rhetoric-map/",
    "excerpt": "A guide to distinguishing annexation, territorial claims, economic pressure and political rhetoric when leaders discuss neighbouring territory.",
    "categories": [
      "Borders & Maps",
      "Geopolitics"
    ],
    "ytId": "rMUqE3poOdw",
    "ytUrl": "https://www.youtube.com/watch?v=rMUqE3poOdw",
    "isShort": true
  },
  {
    "id": 82,
    "date": "2026-11-06",
    "title": "The Massive Map Lie of Russia: Land Area, Population and Settlement",
    "shortTitle": "Russia’s map and population",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/russia-map-area-population-settlement/",
    "excerpt": "Russia is the world’s largest country by area, but its population is concentrated unevenly. Explore the difference between territorial size and human geography.",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ],
    "ytId": "X-sZGyA3mMU",
    "ytUrl": "https://www.youtube.com/watch?v=X-sZGyA3mMU",
    "isShort": true
  },
  {
    "id": 81,
    "date": "2026-11-06",
    "title": "Smallest vs Largest: Why Country Comparisons Need More Than One Number",
    "shortTitle": "Smallest vs largest countries",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/smallest-largest-countries-comparison/",
    "excerpt": "Population, land area, GDP and tourism reveal very different kinds of national scale. Explore how to compare tiny states and large countries responsibly.",
    "categories": [
      "World History"
    ],
    "ytId": "Qt5pmyR4P7c",
    "ytUrl": "https://www.youtube.com/watch?v=Qt5pmyR4P7c",
    "isShort": true
  },
  {
    "id": 80,
    "date": "2026-11-06",
    "title": "The World Map Is a Lie? Understanding Mercator’s Distortion",
    "shortTitle": "The world map is a lie",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/mercator-projection-greenland-africa-map-distortion/",
    "excerpt": "The Mercator projection preserves local angles and directions but dramatically enlarges areas near the poles. Learn why no flat world map can show everything accurately.",
    "categories": [
      "Borders & Maps"
    ],
    "ytId": "lblFtw8bxhE",
    "ytUrl": "https://www.youtube.com/watch?v=lblFtw8bxhE",
    "isShort": true
  },
  {
    "id": 79,
    "date": "2026-11-06",
    "title": "China, the UK, Russia and North America: What Maps Leave Out",
    "shortTitle": "China, UK, Russia and North America",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/hidden-map-china-uk-russia-north-america/",
    "excerpt": "A map-led look at political boundaries, regional histories, population distribution and territorial rhetoric across four major regions.",
    "categories": [
      "Borders & Maps",
      "Geopolitics"
    ],
    "ytId": "pEJWsjo9tPw",
    "ytUrl": "https://www.youtube.com/watch?v=pEJWsjo9tPw",
    "isShort": true
  },
  {
    "id": 78,
    "date": "2026-11-06",
    "title": "Finland’s Taxes and Happiness: What the Rankings Can—and Cannot—Tell Us",
    "shortTitle": "Finland’s taxes and happiness",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/finland-taxes-happiness-country-comparison/",
    "excerpt": "Finland often ranks highly in happiness surveys while collecting substantial tax revenue. Explore the institutions and measurement choices behind the comparison.",
    "categories": [
      "World History"
    ],
    "ytId": "iEgPjU4kRHM",
    "ytUrl": "https://www.youtube.com/watch?v=iEgPjU4kRHM",
    "isShort": true
  },
  {
    "id": 77,
    "date": "2026-11-06",
    "title": "The Strait of Hormuz: Why a Narrow Passage Matters to the World Economy",
    "shortTitle": "The Strait of Hormuz",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/strait-of-hormuz-global-oil-shipping-chokepoint/",
    "excerpt": "The Strait of Hormuz carries a major share of global seaborne oil and LNG. Explore its geography, alternatives and the risks of disruption.",
    "categories": [
      "Borders & Maps",
      "Geopolitics"
    ],
    "ytId": "3Jed6shwn9w",
    "ytUrl": "https://www.youtube.com/watch?v=3Jed6shwn9w",
    "isShort": true
  },
  {
    "id": 76,
    "date": "2026-11-06",
    "title": "Europe’s 2026 Heat Dome: What the Climate Data Actually Shows",
    "shortTitle": "Europe’s 2026 heat dome",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/europe-2026-heat-dome-climate-data/",
    "excerpt": "Western Europe experienced record heat in June–July 2026. Learn what a heat dome is and why death estimates require careful attribution.",
    "categories": [
      "Geopolitics"
    ],
    "ytId": "nsUgotR6fMg",
    "ytUrl": "https://www.youtube.com/watch?v=nsUgotR6fMg",
    "isShort": true
  },
  {
    "id": 75,
    "date": "2026-11-06",
    "title": "92 Years of World Cup Winners: Football’s Geography of Success",
    "shortTitle": "World Cup winners by continent",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/world-cup-winners-geography-history/",
    "excerpt": "From Uruguay 1930 to the modern era, World Cup winners have come from Europe and South America. Explore the record and its context.",
    "categories": [
      "World History"
    ],
    "ytId": "QqBXceckrXw",
    "ytUrl": "https://www.youtube.com/watch?v=QqBXceckrXw",
    "isShort": true
  },
  {
    "id": 74,
    "date": "2026-11-06",
    "title": "Extreme Country Differences, Part One: Immigration, Freedom and Resources",
    "shortTitle": "Extreme country differences part one",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/extreme-country-differences-part-one/",
    "excerpt": "A data-led look at immigration, freedom measures, livestock and natural gas reserves—and the limits of one-number country rankings.",
    "categories": [
      "World History"
    ],
    "ytId": "AomybQgd1Js",
    "ytUrl": "https://www.youtube.com/watch?v=AomybQgd1Js",
    "isShort": true
  },
  {
    "id": 73,
    "date": "2026-11-06",
    "title": "Extreme Country Differences, Part Two: Prison, Literacy and Statehood",
    "shortTitle": "Extreme country differences part two",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/extreme-country-differences-part-two/",
    "excerpt": "A closer look at prison rates, literacy and the history of statehood—and why the world’s rankings depend on how data is defined.",
    "categories": [
      "World History"
    ],
    "ytId": "6eTfkhf9bkY",
    "ytUrl": "https://www.youtube.com/watch?v=6eTfkhf9bkY",
    "isShort": true
  },
  {
    "id": 72,
    "date": "2026-11-06",
    "title": "Geography Facts Your Teacher Skipped: Seven Claims Worth Checking",
    "shortTitle": "Geography facts part four",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/geography-facts-teacher-skipped-part-four/",
    "excerpt": "A fact-checking guide to time zones, rivers, population age and forest cover—why each statistic needs a definition and a date.",
    "categories": [
      "World History"
    ],
    "ytId": "NBrVQ_ABqqE",
    "ytUrl": "https://www.youtube.com/watch?v=NBrVQ_ABqqE",
    "isShort": true
  },
  {
    "id": 71,
    "date": "2026-11-06",
    "title": "Ananas or Pineapple? The Other Side of the Fruit-Name Story",
    "shortTitle": "Pineapple or ananas",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/ananas-pineapple-language-map/",
    "excerpt": "Why so many languages use a form of ananas while English says pineapple—and what the word’s journey reveals about exploration and exchange.",
    "categories": [
      "Video Companion Articles"
    ],
    "ytId": "hZpiGFw6S2g",
    "ytUrl": "https://www.youtube.com/watch?v=hZpiGFw6S2g",
    "isShort": true
  },
  {
    "id": 70,
    "date": "2026-11-06",
    "title": "The Most Extreme Country Gaps: Currency, Languages and Life Expectancy",
    "shortTitle": "Extreme country gaps part three",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/extreme-country-gaps-currency-language-life-expectancy/",
    "excerpt": "A comparison of Kuwait, Lebanon, Switzerland, Ethiopia, Papua New Guinea, North Korea, Monaco, Chad, Venezuela and Luxembourg—using indicators with context.",
    "categories": [
      "World History"
    ],
    "ytId": "3Npp-7R8UnQ",
    "ytUrl": "https://www.youtube.com/watch?v=3Npp-7R8UnQ",
    "isShort": true
  },
  {
    "id": 69,
    "date": "2026-11-06",
    "title": "The World’s Most Land Neighbours: China and Russia Share the Record",
    "shortTitle": "The country with 14 neighbours",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/countries-with-most-land-neighbours-china-russia/",
    "excerpt": "China and Russia each share land borders with 14 countries. Learn why counting neighbours depends on definitions and disputed territories.",
    "categories": [
      "Geopolitics"
    ],
    "ytId": "OTtjL4YNO4w",
    "ytUrl": "https://www.youtube.com/watch?v=OTtjL4YNO4w",
    "isShort": true
  },
  {
    "id": 68,
    "date": "2026-11-06",
    "title": "Mongolia Between Russia and China: Geography of a Landlocked State",
    "shortTitle": "Mongolia between two giants",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/mongolia-between-russia-china-geography/",
    "excerpt": "Mongolia is bordered only by Russia and China. Explore how this position shapes trade routes, security and the country’s strategic choices.",
    "categories": [
      "Geopolitics"
    ],
    "ytId": "qippvneWQdQ",
    "ytUrl": "https://www.youtube.com/watch?v=qippvneWQdQ",
    "isShort": true
  },
  {
    "id": 67,
    "date": "2026-11-06",
    "title": "The Alaska Purchase: Why the United States Paid $7.2 Million in 1867",
    "shortTitle": "The Alaska purchase",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/alaska-purchase-1867-sewards-folly/",
    "excerpt": "The United States purchased Alaska from Russia for $7.2 million in 1867—less than two cents per acre. Explore the treaty, the critics and the strategic value.",
    "categories": [
      "Geopolitics",
      "World History"
    ],
    "ytId": "r0aYGdigdL8",
    "ytUrl": "https://www.youtube.com/watch?v=r0aYGdigdL8",
    "isShort": true
  },
  {
    "id": 66,
    "date": "2026-11-06",
    "title": "Canada’s Lakes: A Freshwater Giant, With Important Caveats",
    "shortTitle": "Canada’s lakes",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/canada-lakes-freshwater-geography/",
    "excerpt": "Canada has an enormous lake area and the Great Lakes hold a major share of the world’s fresh surface water. Separate reliable statistics from viral claims.",
    "categories": [
      "World History"
    ],
    "ytId": "la9mC-zPglc",
    "ytUrl": "https://www.youtube.com/watch?v=la9mC-zPglc",
    "isShort": true
  },
  {
    "id": 65,
    "date": "2026-11-06",
    "title": "The Fastest World Tour: Seven Countries, Seven Different Landscapes",
    "shortTitle": "The fastest world tour",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/fastest-world-tour-seven-countries/",
    "excerpt": "A rapid route through Mexico, Peru, Morocco, Germany, Türkiye, Nepal and Japan—and the geography that makes each destination distinct.",
    "categories": [
      "Video Companion Articles"
    ],
    "ytId": "XLUCsEJH0Bc",
    "ytUrl": "https://www.youtube.com/watch?v=XLUCsEJH0Bc",
    "isShort": true
  },
  {
    "id": 64,
    "date": "2026-11-06",
    "title": "Deutschland, Germany and Allemagne: One Country, Many Names",
    "shortTitle": "Germany’s different names",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/deutschland-germany-allemagne-country-names/",
    "excerpt": "Germany is known by very different names across Europe. Explore the historical roots of Deutschland, Germany, Allemagne and Niemcy.",
    "categories": [
      "World History"
    ],
    "ytId": "EksKOOavYp4",
    "ytUrl": "https://www.youtube.com/watch?v=EksKOOavYp4",
    "isShort": true
  },
  {
    "id": 63,
    "date": "2026-11-06",
    "title": "Hrvatska: Why Croatia Has a Different Name at Home",
    "shortTitle": "Stop calling it Croatia",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/hrvatska-croatia-country-name/",
    "excerpt": "Croatia is called Hrvatska in Croatian. Learn how exonyms such as Croatia, Croazia and Croatie differ from the local name.",
    "categories": [
      "World History"
    ],
    "ytId": "HYjFRPMTho4",
    "ytUrl": "https://www.youtube.com/watch?v=HYjFRPMTho4",
    "isShort": true
  },
  {
    "id": 62,
    "date": "2026-11-06",
    "title": "Shqipëria: Why Albanians Call Their Country the Land of Eagles",
    "shortTitle": "Stop Calling it Albania",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/shqiperia-albania-name-land-of-eagles/",
    "excerpt": "Albania is called Shqipëria in Albanian. Explore the endonym, the familiar English exonym and the way national names travel across languages.",
    "categories": [
      "World History"
    ],
    "ytId": "FKGVLM5brqE",
    "ytUrl": "https://www.youtube.com/watch?v=FKGVLM5brqE",
    "isShort": true
  },
  {
    "id": 61,
    "date": "2026-11-06",
    "title": "Magyarország: The Hungarian Name for Hungary",
    "shortTitle": "Hungary’s real name",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/magyarorszag-hungary-name-origin/",
    "excerpt": "Hungarians call their country Magyarország. Learn how this endonym differs from Hungary, Hongrie and other exonyms across Europe.",
    "categories": [
      "Video Companion Articles"
    ],
    "ytId": "butbfIvbXss",
    "ytUrl": "https://www.youtube.com/watch?v=butbfIvbXss",
    "isShort": true
  },
  {
    "id": 60,
    "date": "2026-11-06",
    "title": "Sakartvelo: Why Georgia Has So Many Different Names",
    "shortTitle": "Georgia’s many names",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/sakartvelo-georgia-country-name/",
    "excerpt": "The Georgian endonym is Sakartvelo, while neighbouring languages use forms such as Gruziya and Gürcistan. Explore the history behind the names.",
    "categories": [
      "World History"
    ],
    "ytId": "KyDS3eQ7t3o",
    "ytUrl": "https://www.youtube.com/watch?v=KyDS3eQ7t3o",
    "isShort": true
  },
  {
    "id": 59,
    "date": "2026-11-06",
    "title": "Hellas or Greece? The Different Names for the Greek State",
    "shortTitle": "The names on your map",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/hellas-greece-name-language-history/",
    "excerpt": "Greece is called Hellas in Greek and has different forms across European languages. Learn how historical exonyms developed.",
    "categories": [
      "World History"
    ],
    "ytId": "Xd6383AwwCE",
    "ytUrl": "https://www.youtube.com/watch?v=Xd6383AwwCE",
    "isShort": true
  },
  {
    "id": 58,
    "date": "2026-11-06",
    "title": "Suomi: The Finnish Name for Finland",
    "shortTitle": "Finland’s real name",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/suomi-finnish-name-finland/",
    "excerpt": "Finland is called Suomi in Finnish. Explore the difference between local country names and the exonyms used by neighbouring languages.",
    "categories": [
      "Video Companion Articles"
    ],
    "ytId": "bqVA8MjU7WE",
    "ytUrl": "https://www.youtube.com/watch?v=bqVA8MjU7WE",
    "isShort": true
  },
  {
    "id": 57,
    "date": "2026-11-06",
    "title": "Switzerland’s Four National Languages and the Name Confoederatio Helvetica",
    "shortTitle": "Switzerland’s real name",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/switzerland-name-confoederatio-helvetica/",
    "excerpt": "Switzerland has four national languages and uses the Latin name Confoederatio Helvetica in some international contexts. Discover why the country’s name varies.",
    "categories": [
      "World History"
    ],
    "ytId": "6A4FxynkxLc",
    "ytUrl": "https://www.youtube.com/watch?v=6A4FxynkxLc",
    "isShort": true
  },
  {
    "id": 56,
    "date": "2026-11-06",
    "title": "Pineapple or Ananas? The Strange Geography of a Fruit’s Name",
    "shortTitle": "Why does the UK say pineapple",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/pineapple-ananas-fruit-name-etymology/",
    "excerpt": "Most European languages use a form of ananas, while English uses pineapple. The difference reflects separate histories of borrowing and word formation.",
    "categories": [
      "Video Companion Articles"
    ],
    "ytId": "EqFUnJiub1k",
    "ytUrl": "https://www.youtube.com/watch?v=EqFUnJiub1k",
    "isShort": true
  },
  {
    "id": 55,
    "date": "2026-11-06",
    "title": "Egypt and Misr: Why the Country Has Different Names in Different Languages",
    "shortTitle": "Stop Calling it Egypt",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/egypt-misr-name-origin/",
    "excerpt": "Egypt and Miṣr/Masr are different language forms for the same country. Learn how ancient Greek, Arabic and local usage shaped the names on world maps.",
    "categories": [
      "World History"
    ],
    "ytId": "BN8PAPy85LY",
    "ytUrl": "https://www.youtube.com/watch?v=BN8PAPy85LY",
    "isShort": true
  },
  {
    "id": 54,
    "date": "2026-11-06",
    "title": "India and Bharat: Two Names, One Constitutional State",
    "shortTitle": "Stop Calling it India",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/india-bharat-two-official-names/",
    "excerpt": "India and Bharat both appear in the Constitution of India. Explore the historical origins and modern use of the country’s two names.",
    "categories": [
      "Geopolitics",
      "World History"
    ],
    "ytId": "lMjM7OB_i74",
    "ytUrl": "https://www.youtube.com/watch?v=lMjM7OB_i74",
    "isShort": true
  },
  {
    "id": 53,
    "date": "2026-11-06",
    "title": "Krankenhaus: Why German Calls a Hospital a “Sick House”",
    "shortTitle": "Why Germans don’t go to hospitals",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/krankenhaus-german-word-hospital/",
    "excerpt": "The German compound Krankenhaus combines words for illness and house. Explore how compound words reveal a language’s structure without reducing it to a joke.",
    "categories": [
      "Video Companion Articles"
    ],
    "ytId": "NuenAs-jGNo",
    "ytUrl": "https://www.youtube.com/watch?v=NuenAs-jGNo",
    "isShort": true
  },
  {
    "id": 52,
    "date": "2026-11-06",
    "title": "Why French Calls a Potato “Pomme de Terre”",
    "shortTitle": "France’s earth-apple potato",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/why-french-calls-potato-pomme-de-terre/",
    "excerpt": "The French name pomme de terre literally means “apple of the earth.” Discover the history behind this distinctive word and how food names travel across languages.",
    "categories": [
      "World History"
    ],
    "ytId": "j0I9dPl7XDo",
    "ytUrl": "https://www.youtube.com/watch?v=j0I9dPl7XDo",
    "isShort": true
  },
  {
    "id": 49,
    "date": "2026-11-06",
    "title": "India’s Hidden Map: Kashmir, Hyderabad, Goa and Sikkim",
    "shortTitle": "India’s hidden map part three",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/india-hidden-map-regions-kashmir-hyderabad-goa-sikkim/",
    "excerpt": "Four different regional histories show why the modern political map of India cannot be understood without princely states, colonial rule and post-independence integration.",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ],
    "ytId": "FEaGel-Agfk",
    "ytUrl": "https://www.youtube.com/watch?v=FEaGel-Agfk",
    "isShort": true
  },
  {
    "id": 48,
    "date": "2026-11-06",
    "title": "Five Regions, Five Histories: Understanding China’s Diverse Borderlands",
    "shortTitle": "Five regions, five histories",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/china-five-regions-borderlands-history/",
    "excerpt": "Tibet, Xinjiang, Inner Mongolia, Manchuria and Yunnan each have distinct histories. A careful look at the regions behind China’s modern map.",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ],
    "ytId": "q6LmF1TtpWI",
    "ytUrl": "https://www.youtube.com/watch?v=q6LmF1TtpWI",
    "isShort": true
  },
  {
    "id": 47,
    "date": "2026-11-06",
    "title": "The World Is Stranger Than You Think: Reading Borders as History",
    "shortTitle": "The world is stranger than you think",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/world-is-stranger-than-you-think-borders-history/",
    "excerpt": "A field guide to the channel’s central idea: borders are historical decisions, not timeless features of nature.",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ],
    "ytId": "M18MGP1pFuk",
    "ytUrl": "https://www.youtube.com/watch?v=M18MGP1pFuk",
    "isShort": true
  },
  {
    "id": 46,
    "date": "2026-11-06",
    "title": "The Radcliffe Line: Five Weeks to Partition British India",
    "shortTitle": "The 1947 border",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/radcliffe-line-partition-1947/",
    "excerpt": "How the 1947 boundary commission divided Punjab and Bengal, and why the hurried partition triggered mass displacement and violence.",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ],
    "ytId": "BZG8gxZC5kA",
    "ytUrl": "https://www.youtube.com/watch?v=BZG8gxZC5kA",
    "isShort": true
  },
  {
    "id": 45,
    "date": "2026-11-06",
    "title": "Kashmir: The Dispute Behind One of South Asia’s Most Sensitive Borders",
    "shortTitle": "Kashmir and the Line of Control",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/kashmir-dispute-line-of-control-history/",
    "excerpt": "A careful guide to the 1947 accession dispute, UN involvement, the Line of Control and the region’s complex territorial divisions.",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ],
    "ytId": "QR6-hfN7DWA",
    "ytUrl": "https://www.youtube.com/watch?v=QR6-hfN7DWA",
    "isShort": true
  },
  {
    "id": 44,
    "date": "2026-11-06",
    "title": "Huoshenshan Hospital: The Wuhan Hospital Built in Ten Days",
    "shortTitle": "China’s 10-day hospital",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/huoshenshan-hospital-wuhan-ten-days/",
    "excerpt": "How Wuhan’s emergency Huoshenshan Hospital was planned, built and opened during the first COVID-19 outbreak in 2020.",
    "categories": [
      "Geopolitics",
      "World History"
    ],
    "ytId": "a1BLn72zgQw",
    "ytUrl": "https://www.youtube.com/watch?v=a1BLn72zgQw",
    "isShort": true
  },
  {
    "id": 43,
    "date": "2026-11-06",
    "title": "Five Laws That Change When You Cross a Border",
    "shortTitle": "Laws that change across borders",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/strange-laws-across-borders/",
    "excerpt": "A comparison of rules on chewing gum, media fees, baby names and military obligations—and why viral legal facts need careful context.",
    "categories": [
      "Geopolitics"
    ],
    "ytId": "-wpucRw45v8",
    "ytUrl": "https://www.youtube.com/watch?v=-wpucRw45v8",
    "isShort": true
  },
  {
    "id": 42,
    "date": "2026-11-06",
    "title": "The United Kingdom Is Four Nations: How the Union Took Shape",
    "shortTitle": "The United Kingdom’s four nations",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/united-kingdom-four-nations-history/",
    "excerpt": "England, Scotland, Wales and Northern Ireland have distinct histories. Learn how conquest, parliamentary union and partition shaped the modern United Kingdom.",
    "categories": [
      "Geopolitics",
      "World History"
    ],
    "ytId": "kRoNYuHp_BU",
    "ytUrl": "https://www.youtube.com/watch?v=kRoNYuHp_BU",
    "isShort": true
  },
  {
    "id": 41,
    "date": "2026-11-06",
    "title": "France’s Geography: Why Its Influence Reaches Far Beyond Europe",
    "shortTitle": "France’s Geography: Why Its Influence Reaches Far Beyond Europe",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/france-geography-global-reach/",
    "excerpt": "France’s strategic position is not confined to mainland Europe. Explore French Guiana, overseas territories, maritime access and the geography behind its global reach.",
    "categories": [
      "Geopolitics",
      "World History"
    ],
    "ytId": "LLP3P1N-Ek8",
    "ytUrl": "https://www.youtube.com/watch?v=LLP3P1N-Ek8",
    "isShort": false
  },
  {
    "id": 14,
    "date": "2026-11-06",
    "title": "The Berlin Conference: How European Diplomacy Accelerated the Scramble for Africa",
    "shortTitle": "Every African border",
    "url": "https://ministryofepochs.wordpress.com/2026/11/06/berlin-conference-scramble-for-africa/",
    "excerpt": "The Berlin Conference of 1884–1885 did not draw every African border in one sitting. Discover what the meeting decided, who was excluded, and how its diplomatic rules helped accelerate the Scramble for Africa.",
    "categories": [
      "Borders & Maps",
      "Geopolitics",
      "World History"
    ],
    "ytId": "29vQ5LtUwNU",
    "ytUrl": "https://www.youtube.com/watch?v=29vQ5LtUwNU",
    "isShort": true
  }
];

export const SHORTS_CATALOG: CatalogEntry[] = CATALOG_ARTICLES.filter(item => item.isShort);
