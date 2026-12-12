import React, { useEffect, useState } from 'react';
import {
  Clapperboard,
  ExternalLink,
  Globe,
  MapPin,
  Search,
  Send,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { CountryRecord } from '../types/platform';

interface EpochsAIScreenProps {
  countries: CountryRecord[];
  initialPrompt?: string;
  initialCountryName?: string;
}

interface SearchSourceLink {
  title: string;
  uri: string;
}

interface MapsSourceLink {
  title: string;
  uri: string;
  reviewSnippets?: string[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  model?: string;
  grounding?: 'none' | 'search' | 'maps';
  searchSources?: SearchSourceLink[];
  mapsSources?: MapsSourceLink[];
  timestamp: string;
}

const STARTER_PROMPTS = [
  {
    mode: 'border' as const,
    grounding: 'none' as const,
    label: 'Why do straight-line colonial borders persist in Africa and the Middle East?',
  },
  {
    mode: 'compare' as const,
    grounding: 'search' as const,
    label: 'What are the latest World Bank or UN updates on maritime trade through the Strait of Malacca?',
  },
  {
    mode: 'ask' as const,
    grounding: 'maps' as const,
    label: 'Describe historical and geographic landmarks near Alexandria, Egypt.',
  },
  {
    mode: 'storyboard' as const,
    grounding: 'none' as const,
    label: 'Outline a 60-second Ministry of Epochs script & map shot list on why 95% of Egypt lives by the Nile.',
  },
];

export const EpochsAIScreen: React.FC<EpochsAIScreenProps> = ({
  countries,
  initialPrompt = '',
  initialCountryName = '',
}) => {
  const [mode, setMode] = useState<'ask' | 'compare' | 'border' | 'quiz' | 'storyboard'>('ask');
  const [persona, setPersona] = useState<'scholar' | 'cartographer' | 'economist' | 'storyboard'>('scholar');
  const [modelChoice, setModelChoice] = useState<'standard' | 'fast'>('standard');
  const [grounding, setGrounding] = useState<'none' | 'search' | 'maps'>('none');
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<string>('');
  const [selectedCountryName, setSelectedCountryName] = useState(initialCountryName);
  const [input, setInput] = useState(initialPrompt);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialCountryName) setSelectedCountryName(initialCountryName);
  }, [initialCountryName]);

  useEffect(() => {
    if (initialPrompt) setInput(initialPrompt);
  }, [initialPrompt]);

  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not available in this browser.');
      return;
    }
    setGeoStatus('Requesting location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        setGeoStatus(
          `Location attached (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`
        );
      },
      () => {
        setGeoStatus('Location permission declined; Maps grounding will use query place names.');
      },
      { timeout: 6000 }
    );
  };

  const sendPrompt = async (
    promptText: string,
    overrideMode?: typeof mode,
    overrideGrounding?: typeof grounding
  ) => {
    const clean = promptText.trim();
    if (!clean || loading) return;

    const activeMode = overrideMode || mode;
    const activeGrounding = overrideGrounding || grounding;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/advise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: clean,
          mode: activeMode,
          persona: activeMode === 'storyboard' ? 'storyboard' : persona,
          modelChoice: activeGrounding === 'none' ? modelChoice : 'standard',
          grounding: activeGrounding,
          latLng: activeGrounding === 'maps' && userCoords ? userCoords : undefined,
          countryName: selectedCountryName || undefined,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const json = (await res.json()) as {
        answer?: string;
        model?: string;
        grounding?: 'none' | 'search' | 'maps';
        searchSources?: SearchSourceLink[];
        mapsSources?: MapsSourceLink[];
        error?: string;
      };
      if (!res.ok || !json.answer) {
        throw new Error(json.error || 'Epochs AI could not generate a response.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: json.answer!,
          model: json.model,
          grounding: json.grounding,
          searchSources: json.searchSources || [],
          mapsSources: json.mapsSources || [],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach Epochs AI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <section className="rounded-3xl bg-[#07142B] text-white p-6 sm:p-8 border border-[#D4AF37]/25 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#E7C86E]">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Epochs AI · Free-Tier World Knowledge Adviser</span>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Session</span>
            </button>
          )}
        </div>

        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold">
          Ask About History, Borders, Geopolitics & Country Data
        </h1>
        <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
          Powered strictly by free-tier Gemini models (`gemini-4-hydrogen` and fast `gemini-3.5-flash-lite`) with optional Google Search and Google Maps grounding. Facts are separated from interpretation and uncertainty is always stated.
        </p>

        {/* Research Mode & Storyboard Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            { id: 'ask', label: 'General Inquiry' },
            { id: 'border', label: 'Border History' },
            { id: 'compare', label: 'Country Comparison' },
            { id: 'quiz', label: 'Quiz Builder' },
            { id: 'storyboard', label: 'Episode Script & Storyboard' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id as typeof mode)}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                mode === m.id
                  ? 'bg-[#D4AF37] text-[#07142B]'
                  : 'bg-[#142F5C] text-slate-200 hover:bg-[#1E4078]'
              }`}
            >
              {m.id === 'storyboard' && <Clapperboard className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {/* Free Model Tier, Grounding & Country Focus Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-2 border-t border-white/10">
          {/* Grounding Selector */}
          <div className="flex items-center gap-1 bg-[#0C1D3D] p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setGrounding('none')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
                grounding === 'none' ? 'bg-[#D4AF37] text-[#07142B]' : 'text-slate-300 hover:text-white'
              }`}
            >
              Standard
            </button>
            <button
              type="button"
              onClick={() => setGrounding('search')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors inline-flex items-center justify-center gap-1 ${
                grounding === 'search' ? 'bg-[#D4AF37] text-[#07142B]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Search className="w-3 h-3" aria-hidden="true" />
              <span>Web Search</span>
            </button>
            <button
              type="button"
              onClick={() => setGrounding('maps')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors inline-flex items-center justify-center gap-1 ${
                grounding === 'maps' ? 'bg-[#D4AF37] text-[#07142B]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <MapPin className="w-3 h-3" aria-hidden="true" />
              <span>Maps Places</span>
            </button>
          </div>

          {/* Model & Persona */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={grounding !== 'none'}
              onClick={() => setModelChoice((prev) => (prev === 'standard' ? 'fast' : 'standard'))}
              title="Toggle between Free Standard (gemini-4-hydrogen) and Free Fast (gemini-3.5-flash-lite)"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl border border-white/15 bg-[#142F5C] px-3 text-xs font-medium text-white hover:border-[#D4AF37] disabled:opacity-60"
            >
              <Zap className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>
                {grounding !== 'none'
                  ? 'Grounded (Hydrogen)'
                  : modelChoice === 'fast'
                    ? 'Fast (Flash-Lite Free)'
                    : 'Balanced (Hydrogen Free)'}
              </span>
            </button>

            <select
              value={persona}
              onChange={(e) => setPersona(e.target.value as typeof persona)}
              aria-label="Adviser persona role"
              className="min-h-[38px] rounded-xl border border-white/15 bg-[#142F5C] px-2.5 text-xs text-white focus:outline-none"
            >
              <option value="scholar">Role: World Scholar</option>
              <option value="cartographer">Role: Cartographer</option>
              <option value="economist">Role: Data Analyst</option>
              <option value="storyboard">Role: Documentary Writer</option>
            </select>
          </div>

          {/* Country Context */}
          <select
            value={selectedCountryName}
            onChange={(e) => setSelectedCountryName(e.target.value)}
            aria-label="Optional country context"
            className="min-h-[38px] rounded-xl border border-white/15 bg-[#142F5C] px-3 text-xs text-white focus:outline-none"
          >
            <option value="">Global Context (No Country Lock)</option>
            {countries.map((c) => (
              <option key={c.cca3} value={c.name}>
                Focus: {c.name}
              </option>
            ))}
          </select>
        </div>

        {grounding === 'maps' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#0C1D3D] px-3.5 py-2 text-xs text-slate-200">
            <span className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>
                Google Maps grounding retrieves verified place citations & links. {geoStatus}
              </span>
            </span>
            <button
              type="button"
              onClick={requestUserLocation}
              className="rounded-lg border border-[#D4AF37]/50 px-2.5 py-1 text-[11px] font-semibold text-[#E7C86E] hover:bg-[#142F5C]"
            >
              {userCoords ? 'Refresh Coordinates' : 'Use My Approximate Location'}
            </button>
          </div>
        )}
      </section>

      {/* Conversation Container */}
      <section className="rounded-2xl border border-slate-200 bg-white text-[#0A1628] shadow-xs overflow-hidden flex flex-col min-h-[420px]">
        <div className="flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[540px]">
          {messages.length === 0 ? (
            <div className="space-y-4">
              <p className="text-xs font-semibold text-slate-500">
                Suggested Research & Storyboard Prompts
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setMode(item.mode);
                      setGrounding(item.grounding);
                      void sendPrompt(item.label, item.mode, item.grounding);
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-sm text-[#07142B] hover:border-[#C99A2E] hover:bg-white transition-colors"
                  >
                    <span className="block text-[11px] font-semibold text-[#B5851F] mb-1">
                      {item.grounding === 'search'
                        ? 'Google Search Grounding'
                        : item.grounding === 'maps'
                          ? 'Google Maps Grounding'
                          : item.mode === 'storyboard'
                            ? 'Documentary Storyboard (Free Text AI)'
                            : 'Historical Research'}
                    </span>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[92%] sm:max-w-[84%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#07142B] text-white'
                      : 'border border-slate-200 bg-slate-50 text-[#0A1628]'
                  }`}
                >
                  {msg.text}

                  {/* Grounded Web Search Citations */}
                  {msg.searchSources && msg.searchSources.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200 space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#142F5C]">
                        Verified Google Search Sources:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.searchSources.slice(0, 6).map((src, i) => (
                          <a
                            key={`${src.uri}-${i}`}
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-[#142F5C] hover:border-[#C99A2E]"
                          >
                            <span className="max-w-[200px] truncate">{src.title}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Grounded Google Maps Place Citations */}
                  {msg.mapsSources && msg.mapsSources.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200 space-y-2">
                      <p className="text-[11px] font-semibold text-[#142F5C]">
                        Google Maps Place Citations:
                      </p>
                      <ul className="space-y-1.5">
                        {msg.mapsSources.slice(0, 6).map((place, i) => (
                          <li
                            key={`${place.uri}-${i}`}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                          >
                            <a
                              href={place.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-semibold text-[#142F5C] hover:text-[#B5851F]"
                            >
                              <MapPin className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
                              <span>{place.title}</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                            {place.reviewSnippets && place.reviewSnippets.length > 0 && (
                              <p className="mt-1 text-[11px] text-slate-600">
                                {place.reviewSnippets[0]}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <span className="mt-1 text-[10px] text-slate-500 px-1">
                  {msg.role === 'user' ? 'You' : `Epochs AI (${msg.model || 'gemini-4-hydrogen'})`} · {msg.timestamp}
                </span>
              </div>
            ))
          )}

          {loading && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500 max-w-xs">
              Epochs AI is synthesizing verified context...
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-900"
            >
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendPrompt(input);
          }}
          className="border-t border-slate-200 bg-slate-50 p-3 sm:p-4 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'storyboard'
                ? 'Describe a Ministry of Epochs episode topic for a scene-by-scene script...'
                : selectedCountryName
                  ? `Ask about ${selectedCountryName}'s history, borders, or economy...`
                  : 'Ask a historical, geographic, or geopolitical question...'
            }
            className="flex-1 min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 text-sm text-[#07142B] focus:border-[#07142B] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#07142B] px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white hover:bg-[#142F5C] disabled:opacity-50"
          >
            <Send className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </section>
    </div>
  );
};
