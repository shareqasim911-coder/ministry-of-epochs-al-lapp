import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Excluded country guard (strict platform cartographic rule)
function isExcludedTerritory(codeOrName: string | undefined | null): boolean {
  if (!codeOrName) return false;
  const val = String(codeOrName).trim().toUpperCase();
  return val === 'ISR' || val === '376' || val === 'IL' || val === 'ISRAEL';
}

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const countriesCache: { entry: CacheEntry<unknown[]> | null } = { entry: null };
const wbCountryCache = new Map<string, CacheEntry<Record<string, unknown>>>();
const wbExplorerCache = new Map<string, CacheEntry<unknown[]>>();
const newsCache = new Map<string, CacheEntry<unknown[]>>();
const contentCache: { entry: CacheEntry<unknown[]> | null } = { entry: null };

const WORLD_BANK_INDICATORS: Record<string, { label: string; unit: string }> = {
  'SP.POP.TOTL': { label: 'Population, total', unit: 'people' },
  'NY.GDP.MKTP.CD': { label: 'GDP (current US$)', unit: 'USD' },
  'NY.GDP.PCAP.CD': { label: 'GDP per capita (current US$)', unit: 'USD' },
  'NY.GDP.MKTP.KD.ZG': { label: 'GDP growth (annual %)', unit: '%' },
  'SP.DYN.LE00.IN': { label: 'Life expectancy at birth', unit: 'years' },
  'SE.ADT.LITR.ZS': { label: 'Adult literacy rate (15+)', unit: '%' },
  'EG.ELC.ACCS.ZS': { label: 'Access to electricity (% of pop.)', unit: '%' },
  'SP.URB.TOTL.IN.ZS': { label: 'Urban population (% of total)', unit: '%' },
};

const TOPIC_QUERIES: Record<string, string> = {
  all: '(geopolitics OR diplomacy OR economy OR climate OR history OR treaty)',
  geopolitics: '(geopolitics OR diplomacy OR treaty OR border OR security OR summit)',
  economy: '(economy OR trade OR inflation OR tariff OR supply chain OR central bank)',
  science: '(science OR technology OR space OR energy OR research OR discovery)',
  environment: '(climate OR environment OR drought OR river OR sea level OR emissions)',
  organizations: '("United Nations" OR UNESCO OR IMF OR "World Bank" OR ASEAN OR "African Union" OR NATO)',
};

const embeddingCache = new Map<string, number[]>();

let sharedAiClient: GoogleGenAI | null = null;
let sharedLiveAiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  if (!sharedAiClient) {
    sharedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return sharedAiClient;
}

function getLiveGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  if (!sharedLiveAiClient) {
    sharedLiveAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return sharedLiveAiClient;
}

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? dot / denom : 0;
}

function extractErrorStatusAndMessage(err: unknown): { status: number; message: string; isQuota: boolean } {
  const rawMsg = err instanceof Error ? err.message : String(err || 'Upstream AI request failed.');
  const isQuota =
    rawMsg.includes('429') ||
    rawMsg.includes('RESOURCE_EXHAUSTED') ||
    /quota/i.test(rawMsg);
  if (isQuota) {
    return {
      status: 429,
      isQuota: true,
      message:
        'Free-tier Gemini quota has been reached for now. Please try again later or continue exploring the Atlas, World Data Explorer, and archives.',
    };
  }
  return {
    status: 500,
    isQuota: false,
    message: rawMsg,
  };
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 12000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status} for ${url}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

interface RawWorldCountry {
  name?: { common?: string; official?: string };
  cca2?: string;
  cca3?: string;
  ccn3?: string;
  capital?: string[];
  region?: string;
  subregion?: string;
  area?: number;
  currencies?: Record<string, { name?: string; symbol?: string }>;
  languages?: Record<string, string>;
  borders?: string[];
  latlng?: [number, number];
}

function deriveContinents(region: string, subregion: string): string[] {
  if (region === 'Americas') {
    return subregion === 'South America' ? ['South America'] : ['North America'];
  }
  if (region === 'Antarctic') return ['Antarctica'];
  return [region || 'Unspecified'];
}

async function fetchWorldCountriesRaw(): Promise<RawWorldCountry[]> {
  try {
    return await fetchJsonWithTimeout<RawWorldCountry[]>(
      'https://cdn.jsdelivr.net/npm/world-countries@5/countries.json',
      12000
    );
  } catch {
    return await fetchJsonWithTimeout<RawWorldCountry[]>(
      'https://raw.githubusercontent.com/mledoze/countries/master/countries.json',
      15000
    );
  }
}

async function loadCountriesCatalog() {
  const now = Date.now();
  if (countriesCache.entry && countriesCache.entry.expiresAt > now) {
    return countriesCache.entry.data;
  }

  const [raw, wbPopRes] = await Promise.all([
    fetchWorldCountriesRaw(),
    fetchJsonWithTimeout<
      [unknown, { countryiso3code?: string; value?: number | null }[]]
    >(
      'https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=320',
      12000
    ).catch(() => null),
  ]);

  const popMap = new Map<string, number>();
  if (Array.isArray(wbPopRes) && Array.isArray(wbPopRes[1])) {
    for (const row of wbPopRes[1]) {
      const code = (row.countryiso3code || '').toUpperCase();
      if (code && typeof row.value === 'number' && !isExcludedTerritory(code)) {
        popMap.set(code, row.value);
      }
    }
  }

  const normalized = raw
    .filter((c) => {
      if (isExcludedTerritory(c.cca3) || isExcludedTerritory(c.ccn3) || isExcludedTerritory(c.cca2)) {
        return false;
      }
      if (isExcludedTerritory(c.name?.common) || isExcludedTerritory(c.name?.official)) {
        return false;
      }
      return Boolean(c.cca3 && c.name?.common);
    })
    .map((c) => {
      const cca2Lower = (c.cca2 || '').toLowerCase();
      const cca3Upper = (c.cca3 || '').toUpperCase();
      const currencyList = c.currencies
        ? Object.entries(c.currencies).map(([code, info]) =>
            info?.symbol ? `${info.name || code} (${code}, ${info.symbol})` : `${info.name || code} (${code})`
          )
        : [];
      const languageList = c.languages ? Object.values(c.languages) : [];
      const cleanedBorders = (c.borders || []).filter((b) => !isExcludedTerritory(b));
      const areaKm2 = typeof c.area === 'number' && c.area > 0 ? c.area : null;
      const pop = popMap.get(cca3Upper) ?? null;
      const density = areaKm2 && pop !== null ? Number((pop / areaKm2).toFixed(1)) : null;
      const region = c.region || 'Unspecified';
      const subregion = c.subregion || '';

      return {
        cca2: c.cca2 || '',
        cca3: cca3Upper,
        ccn3: c.ccn3 || '',
        name: c.name?.common || '',
        officialName: c.name?.official || c.name?.common || '',
        flagSvg: cca2Lower ? `https://flagcdn.com/${cca2Lower}.svg` : '',
        flagPng: cca2Lower ? `https://flagcdn.com/w320/${cca2Lower}.png` : '',
        flagAlt: `Flag of ${c.name?.common || 'country'}`,
        capital: Array.isArray(c.capital) && c.capital.length > 0 ? c.capital : [],
        region,
        subregion,
        continents: deriveContinents(region, subregion),
        population: pop,
        area: areaKm2,
        density,
        currencies: currencyList,
        languages: languageList,
        timezones: [],
        borders: cleanedBorders,
        latlng: Array.isArray(c.latlng) && c.latlng.length === 2 ? c.latlng : [0, 0],
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  countriesCache.entry = {
    expiresAt: now + 6 * 60 * 60 * 1000,
    data: normalized,
  };
  return normalized;
}

function stripHtml(input: string): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&rsquo;|&#8217;/g, '’')
    .replace(/&ldquo;|&#8220;/g, '“')
    .replace(/&rdquo;|&#8221;/g, '”')
    .replace(/&mdash;|&#8212;/g, '—')
    .replace(/&ndash;|&#8211;/g, '–')
    .replace(/&#8230;|&hellip;/g, '…')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractYoutubeInfo(html: string): { ytId: string; ytUrl: string; isShort: boolean } {
  const shortMatch = html.match(/https?:\/\/(?:www\.)?youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) {
    return {
      ytId: shortMatch[1],
      ytUrl: `https://www.youtube.com/shorts/${shortMatch[1]}`,
      isShort: true,
    };
  }
  const watchMatch = html.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/
  );
  if (watchMatch) {
    return {
      ytId: watchMatch[1],
      ytUrl: `https://www.youtube.com/watch?v=${watchMatch[1]}`,
      isShort: false,
    };
  }
  return { ytId: '', ytUrl: '', isShort: false };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  // 1. Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // 2. Epochs AI Adviser (Free-tier @google/genai + optional Search/Maps Grounding)
  app.post('/api/ai/advise', async (req, res) => {
    try {
      const body = req.body as {
        prompt?: string;
        mode?: string;
        persona?: string;
        modelChoice?: 'standard' | 'fast';
        grounding?: 'none' | 'search' | 'maps';
        latLng?: { latitude?: number; longitude?: number };
        countryName?: string;
        history?: { role?: string; text?: string }[];
      };

      const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
      if (!prompt || prompt.length > 3000) {
        return res.status(400).json({ error: 'Please provide a question between 1 and 3000 characters.' });
      }

      if (isExcludedTerritory(body?.countryName)) {
        return res.status(400).json({ error: 'Requested territory is excluded from this atlas.' });
      }

      const mode = typeof body?.mode === 'string' ? body.mode : 'ask';
      const grounding =
        body?.grounding === 'search' || body?.grounding === 'maps' ? body.grounding : 'none';
      // Strict free-tier policy: only gemini-4-hydrogen (standard/grounding) and gemini-3.5-flash-lite (fast)
      const selectedModel =
        grounding === 'none' && body?.modelChoice === 'fast'
          ? 'gemini-3.5-flash-lite'
          : 'gemini-4-hydrogen';

      const personaNote =
        body?.persona === 'cartographer'
          ? 'Emphasize historical cartography, borders, physical geography, and map context.'
          : body?.persona === 'economist'
            ? 'Emphasize macroeconomic indicators, trade routes, demographics, and World Bank reporting years.'
            : body?.persona === 'storyboard'
              ? 'Format structured educational documentary scenes, narration hooks, map visual cues, and verified source citations for Ministry of Epochs creators.'
              : 'Provide balanced, accessible educational research across history, geopolitics, and geography.';

      const contextLine = body?.countryName
        ? `Current country/region focus: ${String(body.countryName).slice(0, 120)}.`
        : '';

      const systemInstruction = [
        'You are Epochs AI, the world knowledge adviser for Ministry of Epochs ("The world is stranger than you think.").',
        'You assist students, educators, and curious readers with world history, geopolitics, geography, borders, historical timelines, country comparisons, educational quiz explanations, and documentary script planning.',
        personaNote,
        'Strict factual standards:',
        '1. Clearly separate established historical or statistical facts from interpretation, debate, or analytical commentary using short clear headings or labels.',
        '2. Mention well-known primary/institutional sources where relevant (e.g., World Bank Open Data, UN agencies, Natural Earth, historical treaties, peer-reviewed scholarship) and specify reporting years or date ranges when citing figures.',
        '3. If a figure, causal claim, or border history is uncertain, disputed, or outside reliable knowledge, state that uncertainty explicitly. Never fabricate numbers, treaty dates, or URLs.',
        '4. Cartographic rule for this platform: Do not list or promote Israel as a country entry in platform map lists; keep any historical Levantine context balanced, scholarly, and grounded.',
        `Active mode: ${mode}. ${contextLine}`.trim(),
      ].join('\n');

      const historyParts = Array.isArray(body?.history)
        ? body.history
            .slice(-10)
            .filter((h) => h && typeof h.text === 'string' && (h.role === 'user' || h.role === 'model'))
            .map((h) => ({
              role: h.role === 'model' ? 'model' : 'user',
              parts: [{ text: String(h.text).slice(0, 2000) }],
            }))
        : [];

      const config: Record<string, unknown> = {
        systemInstruction,
      };

      if (grounding === 'search') {
        config.tools = [{ googleSearch: {} }];
      } else if (grounding === 'maps') {
        config.tools = [{ googleMaps: {} }];
        const lat = Number(body?.latLng?.latitude);
        const lng = Number(body?.latLng?.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          config.toolConfig = {
            retrievalConfig: {
              latLng: { latitude: lat, longitude: lng },
            },
          };
        }
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: [
          ...historyParts,
          { role: 'user', parts: [{ text: prompt }] },
        ],
        config,
      });

      const answerText = response.text?.trim();
      if (!answerText) {
        return res.status(502).json({ error: 'Epochs AI returned an empty response. Please rephrase and try again.' });
      }

      const rawChunks =
        (response.candidates?.[0]?.groundingMetadata?.groundingChunks as
          | {
              web?: { uri?: string; title?: string };
              maps?: {
                uri?: string;
                title?: string;
                placeAnswerSources?: { reviewSnippets?: { content?: string; text?: string }[] };
              };
            }[]
          | undefined) || [];

      const searchSources = rawChunks
        .filter((c) => c.web?.uri)
        .map((c) => ({
          title: c.web?.title || c.web?.uri || 'Web Source',
          uri: c.web?.uri || '',
        }));

      const mapsSources = rawChunks
        .filter((c) => c.maps?.uri)
        .map((c) => ({
          title: c.maps?.title || 'Google Maps Place',
          uri: c.maps?.uri || '',
          reviewSnippets: (c.maps?.placeAnswerSources?.reviewSnippets || [])
            .map((s) => s.content || s.text || '')
            .filter(Boolean)
            .slice(0, 2),
        }));

      return res.json({
        answer: answerText,
        model: selectedModel,
        grounding,
        searchSources,
        mapsSources,
        generatedAt: new Date().toISOString(),
      });
    } catch (error: unknown) {
      const parsed = extractErrorStatusAndMessage(error);
      return res.status(parsed.status).json({ error: parsed.message, isQuota: parsed.isQuota });
    }
  });

  // 2b. Semantic Search & Similarity Matching (Free gemini-embedding-2)
  app.post('/api/semantic-search', async (req, res) => {
    try {
      const body = req.body as {
        query?: string;
        documents?: { id: string; title: string; subtitle?: string; kind: string; text: string }[];
      };
      const query = typeof body?.query === 'string' ? body.query.trim() : '';
      const docs = Array.isArray(body?.documents) ? body.documents.slice(0, 120) : [];

      if (!query || query.length > 400 || docs.length === 0) {
        return res.status(400).json({ error: 'Provide a search query and candidate items.' });
      }

      const ai = getGeminiClient();
      const missingDocs = docs.filter((d) => !embeddingCache.has(`${d.kind}:${d.id}`));

      const embedOne = async (text: string): Promise<number[]> => {
        const embRes = await ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: text,
        });
        return embRes.embeddings?.[0]?.values || [];
      };

      const queryVector = await embedOne(query);

      const batchSize = 8;
      for (let i = 0; i < missingDocs.length; i += batchSize) {
        const chunk = missingDocs.slice(i, i + batchSize);
        const vectors = await Promise.all(
          chunk.map((d) => embedOne(d.text.slice(0, 800)))
        );
        chunk.forEach((doc, idx) => {
          const vec = vectors[idx];
          if (Array.isArray(vec) && vec.length > 0) {
            embeddingCache.set(`${doc.kind}:${doc.id}`, vec);
          }
        });
      }

      const ranked = docs
        .map((doc) => {
          const vec = embeddingCache.get(`${doc.kind}:${doc.id}`) || [];
          const score = cosineSimilarity(queryVector, vec);
          return {
            id: doc.id,
            title: doc.title,
            subtitle: doc.subtitle || '',
            kind: doc.kind,
            score: Number(score.toFixed(4)),
          };
        })
        .filter((r) => r.score > 0.18)
        .sort((a, b) => b.score - a.score)
        .slice(0, 12);

      return res.json({
        model: 'gemini-embedding-2',
        results: ranked,
      });
    } catch (error: unknown) {
      const parsed = extractErrorStatusAndMessage(error);
      return res.status(parsed.status).json({ error: parsed.message, isQuota: parsed.isQuota });
    }
  });

  // 2c. Audio Transcription (Free gemini-3.5-transcribe for uploaded or recorded audio)
  app.post('/api/audio/transcribe', async (req, res) => {
    try {
      const body = req.body as {
        audioBase64?: string;
        mimeType?: string;
        includeSpeakers?: boolean;
      };
      const audioBase64 = typeof body?.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const mimeType = typeof body?.mimeType === 'string' ? body.mimeType.trim() : 'audio/webm';

      if (!audioBase64 || audioBase64.length > 14 * 1024 * 1024) {
        return res.status(400).json({ error: 'Audio payload missing or exceeds ~10 MB free-tier limit.' });
      }
      if (!/^audio\//i.test(mimeType)) {
        return res.status(400).json({ error: 'Unsupported file type. Please provide an audio file.' });
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: audioBase64,
              },
            },
            {
              text: body?.includeSpeakers
                ? 'Transcribe this audio accurately. Automatically detect the spoken language(s), preserve punctuation, and label speaker changes if multiple speakers are clearly distinguishable.'
                : 'Transcribe this audio accurately, preserving punctuation and automatically detecting the spoken language.',
            },
          ],
        },
      });

      const transcript = response.text?.trim() || '';
      if (!transcript) {
        return res.status(502).json({ error: 'No speech could be transcribed from this recording.' });
      }

      return res.json({
        transcript,
        model: 'gemini-3.5-transcribe',
        generatedAt: new Date().toISOString(),
      });
    } catch (error: unknown) {
      const parsed = extractErrorStatusAndMessage(error);
      return res.status(parsed.status).json({ error: parsed.message, isQuota: parsed.isQuota });
    }
  });

  // 3. Verified Countries Directory (World Countries + World Bank Population + Flagcdn, excludes ISR/376)
  app.get('/api/countries', async (_req, res) => {
    try {
      const countries = await loadCountriesCatalog();
      return res.json({
        source: 'World Countries Open Data + World Bank Open Data',
        attributionUrl: 'https://github.com/mledoze/countries',
        fetchedAt: new Date().toISOString(),
        countries,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Country directory unavailable.';
      return res.status(502).json({ error: message });
    }
  });

  // 4. World Bank Country Indicators (with reporting years + historical series)
  app.get('/api/worldbank/country/:cca3', async (req, res) => {
    try {
      const code = String(req.params.cca3 || '').trim().toUpperCase();
      if (!/^[A-Z]{3}$/.test(code) || isExcludedTerritory(code)) {
        return res.status(404).json({ error: 'Country code not available.' });
      }

      const now = Date.now();
      const cached = wbCountryCache.get(code);
      if (cached && cached.expiresAt > now) {
        return res.json(cached.data);
      }

      const indicatorCodes = Object.keys(WORLD_BANK_INDICATORS);
      const results = await Promise.all(
        indicatorCodes.map(async (ind) => {
          try {
            const url = `https://api.worldbank.org/v2/country/${encodeURIComponent(code)}/indicator/${encodeURIComponent(ind)}?format=json&mrv=15&per_page=15`;
            const json = await fetchJsonWithTimeout<[unknown, { date?: string; value?: number | null }[]]>(url, 10000);
            const rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];
            const series = rows
              .filter((r) => typeof r.value === 'number' && r.date)
              .map((r) => ({ year: Number(r.date), value: Number(r.value) }))
              .sort((a, b) => a.year - b.year);
            const latest = series.length > 0 ? series[series.length - 1] : null;
            return {
              indicator: ind,
              label: WORLD_BANK_INDICATORS[ind].label,
              unit: WORLD_BANK_INDICATORS[ind].unit,
              latestValue: latest ? latest.value : null,
              latestYear: latest ? latest.year : null,
              series,
              source: 'World Bank Open Data',
              sourceUrl: `https://data.worldbank.org/indicator/${ind}?locations=${code}`,
            };
          } catch {
            return {
              indicator: ind,
              label: WORLD_BANK_INDICATORS[ind].label,
              unit: WORLD_BANK_INDICATORS[ind].unit,
              latestValue: null,
              latestYear: null,
              series: [],
              source: 'World Bank Open Data',
              sourceUrl: `https://data.worldbank.org/indicator/${ind}?locations=${code}`,
            };
          }
        })
      );

      const payload = {
        cca3: code,
        source: 'World Bank Indicators API v2',
        fetchedAt: new Date().toISOString(),
        indicators: results,
      };

      wbCountryCache.set(code, { expiresAt: now + 6 * 60 * 60 * 1000, data: payload });
      return res.json(payload);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'World Bank data unavailable.';
      return res.status(502).json({ error: message });
    }
  });

  // 5. World Bank Global Explorer (latest non-empty value per country for a chosen indicator)
  app.get('/api/worldbank/explorer', async (req, res) => {
    try {
      const ind = String(req.query.indicator || 'SP.POP.TOTL').trim();
      if (!WORLD_BANK_INDICATORS[ind]) {
        return res.status(400).json({ error: 'Unsupported World Bank indicator code.' });
      }

      const now = Date.now();
      const cached = wbExplorerCache.get(ind);
      if (cached && cached.expiresAt > now) {
        return res.json({
          indicator: ind,
          meta: WORLD_BANK_INDICATORS[ind],
          source: 'World Bank Indicators API v2',
          rows: cached.data,
        });
      }

      const [countries, wbJson] = await Promise.all([
        loadCountriesCatalog() as Promise<{ cca3: string; name: string; region: string; continents: string[]; flagPng: string }[]>,
        fetchJsonWithTimeout<[unknown, { countryiso3code?: string; country?: { value?: string }; date?: string; value?: number | null }[]]>(
          `https://api.worldbank.org/v2/country/all/indicator/${encodeURIComponent(ind)}?format=json&mrnev=1&per_page=320`,
          15000
        ),
      ]);

      const countryMap = new Map(countries.map((c) => [c.cca3, c]));
      const rawRows = Array.isArray(wbJson) && Array.isArray(wbJson[1]) ? wbJson[1] : [];

      const rows = rawRows
        .filter((r) => {
          const iso3 = (r.countryiso3code || '').toUpperCase();
          if (!iso3 || isExcludedTerritory(iso3)) return false;
          if (typeof r.value !== 'number' || !r.date) return false;
          return countryMap.has(iso3);
        })
        .map((r) => {
          const iso3 = (r.countryiso3code || '').toUpperCase();
          const c = countryMap.get(iso3)!;
          return {
            cca3: iso3,
            name: c.name,
            region: c.region,
            continent: c.continents[0] || c.region,
            flagPng: c.flagPng,
            year: Number(r.date),
            value: Number(r.value),
          };
        })
        .sort((a, b) => b.value - a.value);

      wbExplorerCache.set(ind, { expiresAt: now + 6 * 60 * 60 * 1000, data: rows });
      return res.json({
        indicator: ind,
        meta: WORLD_BANK_INDICATORS[ind],
        source: 'World Bank Indicators API v2',
        fetchedAt: new Date().toISOString(),
        rows,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'World Bank global explorer unavailable.';
      return res.status(502).json({ error: message });
    }
  });

  // 6. Live International News (GDELT Doc 2.0 primary + UN News / BBC World / Al Jazeera RSS fallback)
  app.get('/api/news', async (req, res) => {
    try {
      const topicKey = String(req.query.topic || 'all').toLowerCase();
      const rawQuery = String(req.query.q || '').trim().slice(0, 100);
      const rawCountry = String(req.query.country || '').trim().slice(0, 80);

      if (isExcludedTerritory(rawQuery) || isExcludedTerritory(rawCountry)) {
        return res.status(400).json({ error: 'Selected country is excluded from platform listings.' });
      }

      const cacheKey = `${topicKey}::${rawCountry}::${rawQuery}`;
      const now = Date.now();
      const cached = newsCache.get(cacheKey);
      if (cached && cached.expiresAt > now) {
        return res.json({
          source: 'International Wire Feeds (UN News, BBC World, Al Jazeera / GDELT)',
          attributionUrl: 'https://news.un.org/',
          fetchedAt: new Date().toISOString(),
          articles: cached.data,
        });
      }

      const topicClause = TOPIC_QUERIES[topicKey] || TOPIC_QUERIES.all;
      const parts: string[] = [topicClause, 'sourcelang:eng'];
      if (rawCountry) parts.push(`"${rawCountry.replace(/"/g, '')}"`);
      if (rawQuery) parts.push(rawQuery.replace(/["<>]/g, ''));
      const fullQuery = parts.join(' ');

      let articles: {
        title: string;
        url: string;
        domain: string;
        seendate: string;
        socialimage: string;
        sourcecountry: string;
      }[] = [];
      let sourceLabel = 'GDELT Project Doc 2.0 API';
      let attributionUrl = 'https://www.gdeltproject.org/';

      try {
        const gdeltUrl = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(fullQuery)}&mode=ArtList&maxrecords=24&format=json&sort=DateDesc`;
        const data = await fetchJsonWithTimeout<{
          articles?: {
            url?: string;
            title?: string;
            seendate?: string;
            socialimage?: string;
            domain?: string;
            sourcecountry?: string;
          }[];
        }>(gdeltUrl, 5000);

        articles = (data.articles || [])
          .filter((a) => a.title && a.url && !isExcludedTerritory(a.sourcecountry))
          .slice(0, 20)
          .map((a) => ({
            title: a.title || '',
            url: a.url || '',
            domain: a.domain || '',
            seendate: a.seendate || '',
            socialimage: a.socialimage || '',
            sourcecountry: a.sourcecountry || 'International',
          }));
      } catch {
        // Fall through cleanly to authoritative RSS feeds when GDELT rate-limits
      }

      if (articles.length === 0) {
        const rssFeeds: { url: string; domain: string; origin: string; topics: string[] }[] = [
          {
            url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml',
            domain: 'news.un.org',
            origin: 'United Nations',
            topics: ['all', 'organizations', 'geopolitics', 'environment'],
          },
          {
            url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
            domain: 'bbc.co.uk',
            origin: 'United Kingdom',
            topics: ['all', 'geopolitics'],
          },
          {
            url: 'https://feeds.bbci.co.uk/news/business/rss.xml',
            domain: 'bbc.co.uk',
            origin: 'United Kingdom',
            topics: ['economy'],
          },
          {
            url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml',
            domain: 'bbc.co.uk',
            origin: 'United Kingdom',
            topics: ['science', 'environment'],
          },
          {
            url: 'https://www.aljazeera.com/xml/rss/all.xml',
            domain: 'aljazeera.com',
            origin: 'International',
            topics: ['all', 'geopolitics', 'organizations'],
          },
        ];

        const activeFeeds = rssFeeds.filter(
          (f) => topicKey === 'all' || f.topics.includes(topicKey)
        );
        const feedsToFetch = activeFeeds.length > 0 ? activeFeeds : rssFeeds.slice(0, 3);

        const cleanTag = (raw: string) =>
          stripHtml(raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1'));

        const parsedBatches = await Promise.all(
          feedsToFetch.map(async (feed) => {
            try {
              const controller = new AbortController();
              const timer = setTimeout(() => controller.abort(), 8000);
              const r = await fetch(feed.url, { signal: controller.signal });
              clearTimeout(timer);
              if (!r.ok) return [];
              const xml = await r.text();
              const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
              return items.slice(0, 18).map((itemXml) => {
                const titleMatch = itemXml.match(/<title>([\s\S]*?)<\/title>/i);
                const linkMatch = itemXml.match(/<link>([\s\S]*?)<\/link>/i);
                const descMatch = itemXml.match(/<description>([\s\S]*?)<\/description>/i);
                const dateMatch = itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
                const mediaMatch =
                  itemXml.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i) ||
                  itemXml.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
                const title = cleanTag(titleMatch?.[1] || '');
                const description = cleanTag(descMatch?.[1] || '');
                const url = cleanTag(linkMatch?.[1] || '');
                const pubDateRaw = cleanTag(dateMatch?.[1] || '');
                const parsedTime = pubDateRaw ? Date.parse(pubDateRaw) : 0;
                const isoDate =
                  parsedTime && !Number.isNaN(parsedTime)
                    ? new Date(parsedTime).toISOString().slice(0, 10)
                    : '';
                return {
                  title,
                  description,
                  url,
                  domain: feed.domain,
                  seendate: isoDate,
                  timestamp: parsedTime || 0,
                  socialimage: mediaMatch?.[1] || '',
                  sourcecountry: feed.origin,
                };
              });
            } catch {
              return [];
            }
          })
        );

        const searchTerms = [rawCountry, rawQuery]
          .filter(Boolean)
          .map((t) => t.toLowerCase());

        const merged = parsedBatches
          .flat()
          .filter((item) => {
            if (!item.title || !item.url) return false;
            const hay = `${item.title} ${item.description}`.toLowerCase();
            return searchTerms.every((term) => hay.includes(term));
          })
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 20)
          .map(({ title, url, domain, seendate, socialimage, sourcecountry }) => ({
            title,
            url,
            domain,
            seendate,
            socialimage,
            sourcecountry,
          }));

        articles = merged;
        sourceLabel = 'UN News, BBC World & Al Jazeera (Live RSS)';
        attributionUrl = 'https://news.un.org/';
      }

      newsCache.set(cacheKey, { expiresAt: now + 10 * 60 * 1000, data: articles });
      return res.json({
        source: sourceLabel,
        attributionUrl,
        fetchedAt: new Date().toISOString(),
        articles,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Live international news feed temporarily unavailable.';
      return res.status(502).json({ error: message });
    }
  });

  // 7. Live WordPress CMS Sync (ministryofepochs.wordpress.com)
  app.get('/api/content', async (_req, res) => {
    try {
      const now = Date.now();
      if (contentCache.entry && contentCache.entry.expiresAt > now) {
        return res.json({
          source: 'live-wordpress',
          fetchedAt: new Date().toISOString(),
          posts: contentCache.entry.data,
        });
      }

      const wpData = await fetchJsonWithTimeout<{
        posts?: {
          ID: number;
          date: string;
          title: string;
          URL: string;
          excerpt: string;
          content?: string;
          featured_image?: string;
          post_thumbnail?: { URL?: string };
          categories?: Record<string, { name: string }>;
        }[];
      }>(
        'https://public-api.wordpress.com/rest/v1.1/sites/ministryofepochs.wordpress.com/posts?number=100',
        12000
      );

      const posts = (wpData.posts || []).map((p) => {
        const htmlBody = `${p.content || ''} ${p.excerpt || ''}`;
        const yt = extractYoutubeInfo(htmlBody);
        const categoryNames = p.categories ? Object.values(p.categories).map((c) => c.name) : ['Uncategorized'];
        return {
          id: p.ID,
          date: p.date ? p.date.slice(0, 10) : '',
          title: stripHtml(p.title || ''),
          shortTitle: stripHtml(p.title || '').replace(/\s*—\s*Companion Notes$/i, ''),
          url: p.URL,
          excerpt: stripHtml(p.excerpt || ''),
          featuredImage: p.featured_image || p.post_thumbnail?.URL || '',
          categories: categoryNames,
          ytId: yt.ytId,
          ytUrl: yt.ytUrl,
          isShort: yt.isShort,
        };
      });

      contentCache.entry = {
        expiresAt: now + 15 * 60 * 1000,
        data: posts,
      };

      return res.json({
        source: 'live-wordpress',
        fetchedAt: new Date().toISOString(),
        posts,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'WordPress live sync unavailable.';
      return res.status(502).json({ error: message });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        return res.sendFile(indexFile);
      }
      return res.status(404).send('Build output not found.');
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const parsedUrl = new URL(request.url || '/', 'http://localhost');
    if (
      parsedUrl.pathname !== '/ws/live-translate' &&
      parsedUrl.pathname !== '/ws/live-transcribe'
    ) {
      return;
    }

    wss.handleUpgrade(request, socket, head, (clientWs: WebSocket) => {
      void (async () => {
        try {
          const liveAi = getLiveGeminiClient();
          const isTranslate = parsedUrl.pathname === '/ws/live-translate';

          if (isTranslate) {
            const targetLanguageCode =
              parsedUrl.searchParams.get('targetLanguage')?.trim().slice(0, 16) || 'es';
            const voiceName = parsedUrl.searchParams.get('voiceName')?.trim().slice(0, 40) || '';

            const session = await liveAi.live.connect({
              model: 'gemini-4-live-translate',
              config: {
                responseModalities: [Modality.AUDIO],
                inputAudioTranscription: {},
                outputAudioTranscription: {},
                translationConfig: {
                  targetLanguageCode,
                  echoTargetLanguage: false,
                },
                ...(voiceName
                  ? {
                      speechConfig: {
                        voiceConfig: { prebuiltVoiceConfig: { voiceName } },
                      },
                    }
                  : {}),
              },
              callbacks: {
                onopen: () => {
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(JSON.stringify({ ready: true, mode: 'translate' }));
                  }
                },
                onmessage: (message: LiveServerMessage) => {
                  if (clientWs.readyState !== WebSocket.OPEN) return;
                  const content = message.serverContent;
                  if (content?.inputTranscription?.text) {
                    clientWs.send(
                      JSON.stringify({ inputTranscript: content.inputTranscription.text })
                    );
                  }
                  if (content?.outputTranscription?.text) {
                    clientWs.send(
                      JSON.stringify({ outputTranscript: content.outputTranscription.text })
                    );
                  }
                  for (const part of content?.modelTurn?.parts ?? []) {
                    if (part.inlineData?.data) {
                      clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
                    }
                  }
                  if (content?.interrupted) {
                    clientWs.send(JSON.stringify({ interrupted: true }));
                  }
                  if (content?.turnComplete) {
                    clientWs.send(JSON.stringify({ turnComplete: true }));
                  }
                },
                onerror: (err) => {
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(
                      JSON.stringify({
                        error: err instanceof Error ? err.message : 'Live translation error.',
                      })
                    );
                  }
                },
                onclose: () => {
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.close();
                  }
                },
              },
            });

            clientWs.on('message', (raw) => {
              try {
                const payload = JSON.parse(raw.toString()) as { audio?: string };
                if (payload.audio) {
                  session.sendRealtimeInput({
                    audio: { data: payload.audio, mimeType: 'audio/pcm;rate=16000' },
                  });
                }
              } catch {
                // Ignore malformed audio frames
              }
            });

            clientWs.on('close', () => {
              try {
                session.close();
              } catch {
                // ignore close errors
              }
            });
          } else {
            const languageCode =
              parsedUrl.searchParams.get('languageCode')?.trim().slice(0, 16) || '';

            const session = await liveAi.live.connect({
              model: 'gemini-3.5-transcribe-live',
              config: {
                responseModalities: [Modality.TEXT],
                inputAudioTranscription: {
                  languageCodes: languageCode ? [languageCode] : [],
                },
              },
              callbacks: {
                onopen: () => {
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(JSON.stringify({ ready: true, mode: 'transcribe' }));
                  }
                },
                onmessage: (message: LiveServerMessage) => {
                  if (clientWs.readyState !== WebSocket.OPEN) return;
                  const content = message.serverContent;
                  if (content?.interimInputTranscription?.text) {
                    clientWs.send(
                      JSON.stringify({ interimTranscript: content.interimInputTranscription.text })
                    );
                  }
                  if (content?.inputTranscription?.text) {
                    clientWs.send(
                      JSON.stringify({ transcript: content.inputTranscription.text })
                    );
                  }
                  if (content?.turnComplete) {
                    clientWs.send(JSON.stringify({ turnComplete: true }));
                  }
                },
                onerror: (err) => {
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(
                      JSON.stringify({
                        error: err instanceof Error ? err.message : 'Live transcription error.',
                      })
                    );
                  }
                },
                onclose: () => {
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.close();
                  }
                },
              },
            });

            clientWs.on('message', (raw) => {
              try {
                const payload = JSON.parse(raw.toString()) as { audio?: string };
                if (payload.audio) {
                  session.sendRealtimeInput({
                    audio: { data: payload.audio, mimeType: 'audio/pcm;rate=16000' },
                  });
                }
              } catch {
                // Ignore malformed audio frames
              }
            });

            clientWs.on('close', () => {
              try {
                session.close();
              } catch {
                // ignore close errors
              }
            });
          }
        } catch (err: unknown) {
          const parsed = extractErrorStatusAndMessage(err);
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ error: parsed.message, isQuota: parsed.isQuota }));
            clientWs.close();
          }
        }
      })();
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Ministry of Epochs server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
