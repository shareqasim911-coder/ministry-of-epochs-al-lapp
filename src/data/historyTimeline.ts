import { HistoricalEvent, TimelineEra } from '../types/platform';

export const TIMELINE_ERAS: TimelineEra[] = [
  'Ancient',
  'Medieval',
  'Empires',
  'Colonialism',
  'World Wars',
  'Cold War',
  'Independence Movements',
  'Modern Geopolitics',
  'Scientific Discoveries',
];

export const HISTORICAL_EVENTS: HistoricalEvent[] = [
  {
    id: 'rosetta-stone-196bce',
    title: 'The Memphis Decree Inscribed on the Rosetta Stone',
    year: -196,
    yearLabel: '196 BCE',
    monthDay: '03-27',
    century: '2nd Century BCE',
    era: 'Ancient',
    region: 'North Africa · Mediterranean',
    summary: 'A trilingual stele issued by Ptolemy V in Memphis later became the key to deciphering Egyptian hieroglyphs.',
    details:
      'Carved in Ancient Egyptian hieroglyphs, Demotic script, and Ancient Greek, the decree recorded priestly tax exemptions and royal honors. Rediscovered in 1799 near Rashid (Rosetta), it enabled Jean-François Champollion and Thomas Young to unlock Egyptian script in 1822.',
    connections: ['Hellenistic Egypt (Ptolemaic Dynasty)', 'Decipherment of Ancient Writing Systems'],
    relatedCountryCodes: ['EGY', 'GRC', 'FRA'],
    coordinates: [30.42, 31.4],
    sources: [
      { label: 'British Museum — Rosetta Stone', url: 'https://www.britishmuseum.org/collection/object/Y_EA24' },
      { label: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/topic/Rosetta-Stone' },
    ],
  },
  {
    id: 'antikythera-wreck-65bce',
    title: 'Sinking of the Antikythera Shipwreck & Mechanical Calculator',
    year: -65,
    yearLabel: 'c. 70–60 BCE',
    century: '1st Century BCE',
    era: 'Scientific Discoveries',
    region: 'Aegean Sea · Mediterranean',
    summary: 'A Roman-era merchant ship sank off Antikythera carrying the earliest known geared analog astronomical computer.',
    details:
      'Recovered by sponge divers in 1900–1901, the bronze mechanism used at least 30 precision interlocking gears to predict solar and lunar eclipses, lunar anomalies, and the four-year cycle of the Panhellenic games.',
    connections: ['Hellenistic Astronomy', 'Ancient Maritime Trade Routes'],
    relatedCountryCodes: ['GRC', 'ITA'],
    coordinates: [23.31, 35.87],
    sources: [
      { label: 'National Archaeological Museum of Athens', url: 'https://www.namuseum.gr/en/' },
    ],
  },
  {
    id: 'house-of-wisdom-baghdad',
    title: 'Flourishing of the Bayt al-Hikma (House of Wisdom) in Baghdad',
    year: 830,
    yearLabel: 'c. 830 CE',
    century: '9th Century CE',
    era: 'Medieval',
    region: 'Middle East · Abbasid Caliphate',
    summary: 'Under Caliph al-Ma’mun, scholars in Baghdad translated Greek, Sanskrit, and Persian scientific treatises into Arabic.',
    details:
      'Mathematicians such as Muhammad ibn Musa al-Khwarizmi developed foundational treatises on algebra (al-jabr) and Hindu-Arabic numerals, preserving and expanding classical astronomy, optics, and medicine.',
    connections: ['Silk Road Scholarly Exchange', 'Medieval Mathematics & Algebra'],
    relatedCountryCodes: ['IRQ', 'IRN', 'IND'],
    coordinates: [44.36, 33.31],
    sources: [
      { label: 'Encyclopaedia Britannica — House of Wisdom', url: 'https://www.britannica.com/place/Bayt-al-Hikmah' },
    ],
  },
  {
    id: 'magna-carta-1215',
    title: 'Sealing of Magna Carta at Runnymede',
    year: 1215,
    yearLabel: 'June 15, 1215',
    monthDay: '06-15',
    century: '13th Century',
    era: 'Medieval',
    region: 'Western Europe',
    summary: 'King John of England sealed the Great Charter, establishing that royal authority was bound by written law.',
    details:
      'Drafted during rebellion by English barons, Clause 39 and 40 affirmed principles of due process and limits on arbitrary taxation, becoming a cornerstone reference in constitutional history.',
    connections: ['Constitutional Law', 'Rise of Parliamentary Institutions'],
    relatedCountryCodes: ['GBR'],
    coordinates: [-0.56, 51.44],
    sources: [
      { label: 'British Library — Magna Carta', url: 'https://www.bl.uk/magna-carta' },
    ],
  },
  {
    id: 'tordesillas-1494',
    title: 'Treaty of Tordesillas Divides Extra-European Claims',
    year: 1494,
    yearLabel: 'June 7, 1494',
    monthDay: '06-07',
    century: '15th Century',
    era: 'Colonialism',
    region: 'Atlantic · Iberia · Americas',
    summary: 'Spain and Portugal drew a meridian 370 leagues west of Cape Verde, reshaping language and colonial borders across South America.',
    details:
      'Brokered after Columbus’s voyages and papal bulls, the treaty shifted the demarcation line westward, placing eastern South America (modern Brazil) inside the Portuguese sphere while allocating lands farther west to Castile.',
    connections: ['Portuguese Empire in Brazil', 'Spanish Colonization of the Americas'],
    relatedCountryCodes: ['ESP', 'PRT', 'BRA', 'CPV'],
    coordinates: [-5.0, 41.5],
    sources: [
      { label: 'Library of Congress — Treaty of Tordesillas', url: 'https://guides.loc.gov/' },
    ],
  },
  {
    id: 'westphalia-1648',
    title: 'Peace of Westphalia Ends the Thirty Years’ War',
    year: 1648,
    yearLabel: 'October 24, 1648',
    monthDay: '10-24',
    century: '17th Century',
    era: 'Empires',
    region: 'Central Europe',
    summary: 'Treaties signed at Münster and Osnabrück codified territorial sovereignty and formally recognized Swiss and Dutch independence.',
    details:
      'After decades of devastating conflict across the Holy Roman Empire, the Westphalian settlement established legal recognition of territorial states and religious coexistence among Catholic, Lutheran, and Calvinist principalities.',
    connections: ['Modern International Law', 'Formation of the Dutch Republic'],
    relatedCountryCodes: ['DEU', 'NLD', 'CHE', 'SWE', 'FRA'],
    coordinates: [7.62, 51.96],
    sources: [
      { label: 'Encyclopaedia Britannica — Peace of Westphalia', url: 'https://www.britannica.com/event/Peace-of-Westphalia' },
    ],
  },
  {
    id: 'haitian-independence-1804',
    title: 'Haiti Declares Independence Following the Haitian Revolution',
    year: 1804,
    yearLabel: 'January 1, 1804',
    monthDay: '01-01',
    century: '19th Century',
    era: 'Independence Movements',
    region: 'Caribbean · Americas',
    summary: 'Saint-Domingue became the independent Republic of Haiti—the first free Black republic and second independent state in the Americas.',
    details:
      'Led by Toussaint Louverture and Jean-Jacques Dessalines after a 13-year struggle against slavery and French colonial rule, Haiti’s independence reshaped abolitionist movements and Atlantic geopolitics.',
    connections: ['Louisiana Purchase (1803)', 'Abolition of the Atlantic Slave Trade'],
    relatedCountryCodes: ['HTI', 'FRA', 'USA'],
    coordinates: [-72.34, 18.54],
    sources: [
      { label: 'Library of Congress — Haitian Revolution', url: 'https://www.loc.gov/' },
    ],
  },
  {
    id: 'berlin-conference-1884',
    title: 'The Berlin Conference Formalizes Rules for Partitioning Africa',
    year: 1884,
    yearLabel: '1884–1885',
    monthDay: '11-15',
    century: '19th Century',
    era: 'Colonialism',
    region: 'Africa · Europe',
    summary: 'Fourteen European powers and the United States met in Berlin without African representation to regulate colonial claims across the continent.',
    details:
      'Establishing the doctrine of "effective occupation," the General Act accelerated the Scramble for Africa, drawing geometric borders that cut across linguistic, cultural, and ecological regions—consequences still visible in modern African geography.',
    connections: ['Scramble for Africa', 'Post-Colonial African Borders'],
    relatedCountryCodes: ['DEU', 'COD', 'BEL', 'GBR', 'FRA'],
    coordinates: [13.4, 52.52],
    sources: [
      { label: 'Encyclopaedia Britannica — Berlin West Africa Conference', url: 'https://www.britannica.com/event/Berlin-West-Africa-Conference' },
    ],
  },
  {
    id: 'sykes-picot-1916',
    title: 'Sykes–Picot Agreement Maps Post-Ottoman Spheres in the Middle East',
    year: 1916,
    yearLabel: 'May 16, 1916',
    monthDay: '05-16',
    century: '20th Century',
    era: 'World Wars',
    region: 'Middle East',
    summary: 'A secret wartime accord between Britain and France, with Russian assent, outlined planned zones of control across Ottoman Arab provinces.',
    details:
      'Negotiated by Mark Sykes and François Georges-Picot during World War I, the correspondence conflicted with promises made in the McMahon–Hussein correspondence and laid groundwork for League of Nations mandates.',
    connections: ['Collapse of the Ottoman Empire', 'League of Nations Mandates'],
    relatedCountryCodes: ['IRQ', 'SYR', 'LBN', 'JOR', 'PSE', 'GBR', 'FRA'],
    coordinates: [38.9, 34.5],
    sources: [
      { label: 'The National Archives (UK)', url: 'https://www.nationalarchives.gov.uk/' },
    ],
  },
  {
    id: 'un-charter-1945',
    title: 'Signing of the United Nations Charter in San Francisco',
    year: 1945,
    yearLabel: 'June 26, 1945',
    monthDay: '06-26',
    century: '20th Century',
    era: 'World Wars',
    region: 'Global',
    summary: 'Representatives of 50 countries signed the founding treaty of the United Nations, coming into force on October 24, 1945.',
    details:
      'Created in the aftermath of World War II to prevent future global conflict, the Charter established the Security Council, General Assembly, International Court of Justice, and principles of sovereign equality.',
    connections: ['Post-WWII International Order', 'Universal Declaration of Human Rights (1948)'],
    relatedCountryCodes: ['USA', 'GBR', 'FRA', 'CHN'],
    coordinates: [-122.41, 37.77],
    sources: [
      { label: 'United Nations — History of the UN Charter', url: 'https://www.un.org/en/about-us/history-of-the-un' },
    ],
  },
  {
    id: 'partition-india-pakistan-1947',
    title: 'Independence & Partition of British India into India and Pakistan',
    year: 1947,
    yearLabel: 'August 14–15, 1947',
    monthDay: '08-14',
    century: '20th Century',
    era: 'Independence Movements',
    region: 'South Asia',
    summary: 'End of British colonial rule produced two independent states along hastily drawn Radcliffe Line borders, triggering mass displacement.',
    details:
      'On August 14 (Pakistan) and August 15 (India), 1947, British India was partitioned into the Dominions of Pakistan (West and East) and India. Over 14 million people crossed the new borders amid severe communal violence, leaving enduring geopolitical legacies in South Asia.',
    connections: ['Radcliffe Boundary Commission', 'Bangladesh Liberation War (1971)'],
    relatedCountryCodes: ['PAK', 'IND', 'BGD', 'GBR'],
    coordinates: [74.35, 31.52],
    sources: [
      { label: 'British Library — Indian Independence Archive', url: 'https://www.bl.uk/' },
    ],
  },
  {
    id: 'bandung-conference-1955',
    title: 'Bandung Conference Launches Non-Aligned Solidarity',
    year: 1955,
    yearLabel: 'April 18–24, 1955',
    monthDay: '04-18',
    century: '20th Century',
    era: 'Cold War',
    region: 'Asia · Africa',
    summary: 'Twenty-nine newly independent Asian and African nations met in Bandung, Indonesia to chart an independent path outside Cold War blocs.',
    details:
      'Hosted by Indonesia and co-sponsored by Burma, Ceylon, India, and Pakistan, the conference condemned colonialism and articulated principles of peaceful coexistence that paved the way for the Non-Aligned Movement (1961).',
    connections: ['Decolonization of Asia and Africa', 'Non-Aligned Movement'],
    relatedCountryCodes: ['IDN', 'IND', 'PAK', 'EGY', 'GHA'],
    coordinates: [107.61, -6.91],
    sources: [
      { label: 'UN Archives & Records', url: 'https://www.un.org/' },
    ],
  },
  {
    id: 'year-of-africa-1960',
    title: 'The "Year of Africa": Seventeen Nations Gain Independence',
    year: 1960,
    yearLabel: '1960',
    monthDay: '01-01',
    century: '20th Century',
    era: 'Independence Movements',
    region: 'Africa',
    summary: 'Seventeen African territories achieved formal independence in a single year, transforming the membership of the United Nations.',
    details:
      'Starting with Cameroon on January 1 and including Nigeria, Senegal, Mali, Congo (Kinshasa), Somalia, and Madagascar, 1960 marked a decisive turning point in African self-governance and the end of European colonial empires.',
    connections: ['Organization of African Unity (1963)', 'Post-Colonial State Building'],
    relatedCountryCodes: ['NGA', 'CMR', 'SEN', 'COD', 'SOM', 'MDG'],
    coordinates: [8.67, 9.08],
    sources: [
      { label: 'United Nations Decolonization Archive', url: 'https://www.un.org/dppa/decolonization/en' },
    ],
  },
  {
    id: 'apollo-11-1969',
    title: 'Apollo 11 Completes First Crewed Moon Landing',
    year: 1969,
    yearLabel: 'July 20, 1969',
    monthDay: '07-20',
    century: '20th Century',
    era: 'Scientific Discoveries',
    region: 'Global · Space',
    summary: 'Astronauts Neil Armstrong and Buzz Aldrin landed on Mare Tranquillitatis while Michael Collins orbited above.',
    details:
      'The culmination of the Space Race saw global live television broadcasts watched by an estimated 650 million people and opened an era of planetary geology and orbital Earth observation.',
    connections: ['Cold War Space Race', 'Modern Satellite Cartography'],
    relatedCountryCodes: ['USA'],
    coordinates: [-80.6, 28.57],
    sources: [
      { label: 'NASA Apollo 11 Mission Overview', url: 'https://www.nasa.gov/mission/apollo-11/' },
    ],
  },
  {
    id: 'berlin-wall-1989',
    title: 'Fall of the Berlin Wall Signals End of Cold War Division',
    year: 1989,
    yearLabel: 'November 9, 1989',
    monthDay: '11-09',
    century: '20th Century',
    era: 'Cold War',
    region: 'Europe',
    summary: 'After 28 years dividing East and West Berlin, border crossings opened on November 9, leading to German reunification in 1990.',
    details:
      'Mass peaceful protests across East Germany and Hungary’s opening of its border with Austria forced the collapse of the barrier, accelerating the dissolution of the Warsaw Pact and the Soviet Union in 1991.',
    connections: ['German Reunification (1990)', 'Dissolution of the USSR (1991)'],
    relatedCountryCodes: ['DEU', 'POL', 'HUN'],
    coordinates: [13.38, 52.51],
    sources: [
      { label: 'Encyclopaedia Britannica — Berlin Wall', url: 'https://www.britannica.com/topic/Berlin-Wall' },
    ],
  },
  {
    id: 'maastricht-eu-1993',
    title: 'Maastricht Treaty Establishes the European Union',
    year: 1993,
    yearLabel: 'November 1, 1993',
    monthDay: '11-01',
    century: '20th Century',
    era: 'Modern Geopolitics',
    region: 'Europe',
    summary: 'Entering into force in 1993, the treaty deepened European economic and political integration and laid the path for the euro.',
    details:
      'Signed in Maastricht, Netherlands in 1992, the agreement created European citizenship alongside national citizenship and established institutional pillars covering monetary union and common foreign policy.',
    connections: ['Schengen Area Borders', 'Eurozone Launch (1999)'],
    relatedCountryCodes: ['NLD', 'DEU', 'FRA', 'BEL', 'ITA'],
    coordinates: [5.69, 50.85],
    sources: [
      { label: 'European Union Official History', url: 'https://european-union.europa.eu/' },
    ],
  },
  {
    id: 'paris-agreement-2015',
    title: 'Adoption of the Paris Climate Agreement',
    year: 2015,
    yearLabel: 'December 12, 2015',
    monthDay: '12-12',
    century: '21st Century',
    era: 'Modern Geopolitics',
    region: 'Global',
    summary: 'Nearly 200 parties adopted a legally binding international treaty on climate change to limit warming well below 2°C.',
    details:
      'Adopted at COP21 in Paris, the framework pairs nationally determined contributions (NDCs) with five-year global stocktakes and climate finance mechanisms.',
    connections: ['Global Energy Transition', 'UNFCCC Climate Diplomacy'],
    relatedCountryCodes: ['FRA', 'CHN', 'IND', 'BRA', 'USA'],
    coordinates: [2.35, 48.85],
    sources: [
      { label: 'UNFCCC — The Paris Agreement', url: 'https://unfccc.int/process-and-meetings/the-paris-agreement' },
    ],
  },
];

export interface BorderCaseStudy {
  id: string;
  title: string;
  region: string;
  epochRange: string;
  thenLabel: string;
  nowLabel: string;
  thenSummary: string;
  nowSummary: string;
  storyNote: string;
  coordinates: [number, number];
  countryCodes: string[];
  sourceLabel: string;
  sourceUrl: string;
}

export const BORDER_EXPLORER_STUDIES: BorderCaseStudy[] = [
  {
    id: 'fertile-crescent-levant',
    title: 'Ottoman Vilayets to Modern Nation-State Borders',
    region: 'Eastern Mediterranean & Mesopotamia',
    epochRange: '1914 vs Modern',
    thenLabel: 'c. 1914 (Late Ottoman Provinces)',
    nowLabel: 'Contemporary Sovereign & Territorial Boundaries',
    thenSummary:
      'Prior to World War I, administration across the Levant and Mesopotamia followed Ottoman vilayets (Aleppo, Beirut, Damascus, Baghdad, Basra, Mosul) and the Mutasarrifate of Jerusalem without straight desert borders.',
    nowSummary:
      'Post-WWI mandates and mid-20th-century independence established Jordan, Syria, Lebanon, Iraq, and the internationally recognized State of Palestine (West Bank & Gaza Strip).',
    storyNote: 'Explores how administrative provinces became rigid international frontiers across desert corridors.',
    coordinates: [36.2, 33.5],
    countryCodes: ['PSE', 'JOR', 'LBN', 'SYR', 'IRQ'],
    sourceLabel: 'UN Geospatial & The National Archives',
    sourceUrl: 'https://www.un.org/geospatial/',
  },
  {
    id: 'south-asia-1947-1971',
    title: 'British India → India, Pakistan & Bangladesh',
    region: 'South Asia',
    epochRange: '1947 vs 1971–Present',
    thenLabel: '1947 Partition (West & East Pakistan + India)',
    nowLabel: 'Independent India, Pakistan, and Bangladesh',
    thenSummary:
      'The 1947 Radcliffe Line divided Punjab and Bengal into India and a two-wing Pakistan separated by over 1,600 km of Indian territory.',
    nowSummary:
      'In December 1971, East Pakistan became the independent Republic of Bangladesh, while enclaves along the India–Bangladesh border were simplified by the 2015 Land Boundary Agreement.',
    storyNote: 'Highlights the 2015 exchange of 162 enclaves—one of the strangest border resolutions in modern history.',
    coordinates: [88.9, 25.8],
    countryCodes: ['PAK', 'IND', 'BGD'],
    sourceLabel: 'World Bank & Library of Congress',
    sourceUrl: 'https://www.loc.gov/',
  },
  {
    id: 'central-europe-1989',
    title: 'Cold War Curtain → Single Market & Reunification',
    region: 'Central & Eastern Europe',
    epochRange: '1988 vs Present',
    thenLabel: '1988 (Divided Germany, Czechoslovakia, USSR)',
    nowLabel: 'Reunified Germany & Post-1991 Independent Republics',
    thenSummary:
      'Between 1945 and 1990, the Iron Curtain split Europe across East/West Germany, Czechoslovakia, and the Soviet Union’s western republics.',
    nowSummary:
      'Between 1990 and 1993, Germany reunified, the Baltic and Eastern European republics regained sovereignty, and Czechoslovakia peacefully split into Czechia and Slovakia.',
    storyNote: 'Demonstrates how peaceful political transitions redrew over 20,000 km of European borders in four years.',
    coordinates: [16.5, 50.1],
    countryCodes: ['DEU', 'CZE', 'SVK', 'POL', 'UKR', 'LTU'],
    sourceLabel: 'European Union Historical Archives',
    sourceUrl: 'https://european-union.europa.eu/',
  },
  {
    id: 'horn-and-nile-corridor',
    title: 'Nile Basin & Horn of Africa Maritime Corridors',
    region: 'Northeast Africa & Red Sea',
    epochRange: '1950s vs Present',
    thenLabel: 'Colonial Protectorates & Federations (1950s)',
    nowLabel: 'Contemporary Independent States (incl. Eritrea 1993 & South Sudan 2011)',
    thenSummary:
      'In the early 1950s, Sudan remained under Anglo-Egyptian condominium, Eritrea was federated with Ethiopia, and Red Sea ports were shifting out of colonial administration.',
    nowSummary:
      'Sudan (1956), Djibouti (1977), Eritrea (1993), and South Sudan (2011—the world’s newest UN member state) define a vital corridor connecting the Nile to the Bab-el-Mandeb Strait.',
    storyNote: 'Pairs with Ministry of Epochs coverage on strategic straits, Nile water geography, and Africa’s newest borders.',
    coordinates: [32.5, 15.6],
    countryCodes: ['EGY', 'SDN', 'SSD', 'ETH', 'ERI', 'DJI'],
    sourceLabel: 'United Nations & Natural Earth',
    sourceUrl: 'https://www.naturalearthdata.com/',
  },
];
