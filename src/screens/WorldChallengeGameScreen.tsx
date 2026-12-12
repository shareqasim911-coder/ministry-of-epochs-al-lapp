import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import countries50m from 'world-atlas/countries-50m.json';
import {
  Award,
  Clock,
  Compass,
  Flag,
  Globe,
  HelpCircle,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HISTORICAL_EVENTS } from '../data/historyTimeline';
import { CountryRecord, QuizResultRecord } from '../types/platform';

type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';
type GameMode = 'flags' | 'capitals' | 'chronology' | 'map_pinpoint' | 'daily';
type Difficulty = 'beginner' | 'intermediate' | 'scholar';

interface GameQuestion {
  id: string;
  mode: GameMode;
  prompt: string;
  subtitle?: string;
  flagUrl?: string;
  options: string[];
  correctIndex: number;
  targetCountry?: CountryRecord;
  hint1: string;
  hint2: string;
  explanation: string;
}

interface StoredGameStats {
  bestScore: number;
  gamesPlayed: number;
  bestStreak: number;
}

interface WorldChallengeGameScreenProps {
  countries: CountryRecord[];
  onSelectCountryOnAtlas?: (country: CountryRecord) => void;
  onRecordQuizScore?: (result: Omit<QuizResultRecord, 'id' | 'ownerId'>) => Promise<void>;
}

interface GeoFeatureProps {
  name?: string;
}

type CountryFeature = GeoJSON.Feature<GeoJSON.Geometry, GeoFeatureProps> & {
  id?: string | number;
};

const STORAGE_KEY = 'moe_world_challenge_stats_v1';
const ROUNDS_PER_GAME = 8;

const MODE_CARDS: {
  id: GameMode;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'flags', title: 'Flags & Nations', subtitle: 'Identify sovereign emblems', icon: Flag },
  { id: 'capitals', title: 'Capitals & Borders', subtitle: 'Match capitals & neighbors', icon: Compass },
  { id: 'chronology', title: 'Chronology Duel', subtitle: 'Order major world turning points', icon: Clock },
  { id: 'map_pinpoint', title: 'Atlas Pinpoint', subtitle: 'Locate nations on the world map', icon: MapPin },
  { id: 'daily', title: 'Daily Gauntlet', subtitle: 'Day-seeded global knowledge mix', icon: Sparkles },
];

function isExcludedCountry(c: CountryRecord): boolean {
  return (
    c.cca3 === 'ISR' ||
    c.ccn3 === '376' ||
    c.cca2 === 'IL' ||
    /^israel$/i.test(c.name.trim())
  );
}

function isExcludedFeature(feat: CountryFeature): boolean {
  const idStr = feat.id !== undefined && feat.id !== null ? String(feat.id).trim() : '';
  const nameStr = (feat.properties?.name || '').trim().toLowerCase();
  return idStr === '376' || nameStr === 'israel';
}

function createSeededRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const WorldChallengeGameScreen: React.FC<WorldChallengeGameScreenProps> = ({
  countries,
  onSelectCountryOnAtlas,
  onRecordQuizScore,
}) => {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [mode, setMode] = useState<GameMode>('daily');
  const [difficulty, setDifficulty] = useState<Difficulty>('intermediate');
  const [muted, setMuted] = useState(false);

  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestSessionStreak, setBestSessionStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [hintTier, setHintTier] = useState<0 | 1 | 2 | 3>(0);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [mapClickedName, setMapClickedName] = useState<string | null>(null);
  const [mapHitCorrect, setMapHitCorrect] = useState<boolean | null>(null);
  const [timeLeft, setTimeLeft] = useState(25);

  const [stats, setStats] = useState<StoredGameStats>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as StoredGameStats;
    } catch {
      // ignore
    }
    return { bestScore: 0, gamesPlayed: 0, bestStreak: 0 };
  });

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playTone = useCallback(
    (type: 'correct' | 'wrong' | 'finish' | 'hint') => {
      if (muted) return;
      try {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContext();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') void ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;
        if (type === 'correct') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.setValueAtTime(659.25, now + 0.08);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
          osc.start(now);
          osc.stop(now + 0.25);
        } else if (type === 'wrong') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.setValueAtTime(175, now + 0.1);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
          osc.start(now);
          osc.stop(now + 0.26);
        } else if (type === 'hint') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, now);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
          osc.start(now);
          osc.stop(now + 0.14);
        } else {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.setValueAtTime(659.25, now + 0.1);
          osc.frequency.setValueAtTime(783.99, now + 0.2);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
          osc.start(now);
          osc.stop(now + 0.45);
        }
      } catch {
        // Audio optional
      }
    },
    [muted]
  );

  // Clean countries list (zero Israel)
  const cleanCountries = useMemo(
    () =>
      countries.filter(
        (c) =>
          !isExcludedCountry(c) &&
          c.population !== null &&
          c.population > 120000 &&
          c.capital &&
          c.capital.length > 0 &&
          c.flagPng
      ),
    [countries]
  );

  // Clean Natural Earth polygons for Atlas Pinpoint round (strictly excluding Israel 376)
  const mapFeatures = useMemo(() => {
    const topo = countries50m as unknown as Topology<{
      countries: GeometryCollection<GeoFeatureProps>;
    }>;
    const geo = feature(topo, topo.objects.countries) as GeoJSON.FeatureCollection<
      GeoJSON.Geometry,
      GeoFeatureProps
    >;
    return (geo.features as CountryFeature[]).filter((f) => !isExcludedFeature(f));
  }, []);

  const countryByCcn3 = useMemo(() => {
    const map = new Map<string, CountryRecord>();
    for (const c of cleanCountries) {
      if (c.ccn3) map.set(c.ccn3.padStart(3, '0'), c);
      map.set(c.name.toLowerCase(), c);
    }
    return map;
  }, [cleanCountries]);

  const mapProjection = useMemo(
    () => d3.geoNaturalEarth1().scale(132).translate([360, 195]),
    []
  );
  const mapPath = useMemo(() => d3.geoPath().projection(mapProjection), [mapProjection]);

  const buildQuestions = useCallback(
    (chosenMode: GameMode, chosenDiff: Difficulty): GameQuestion[] => {
      const todaySeed = Number(new Date().toISOString().slice(0, 10).replace(/-/g, '')) || 20261211;
      const rng =
        chosenMode === 'daily'
          ? createSeededRng(todaySeed + chosenDiff.length * 97)
          : createSeededRng(Date.now() ^ Math.floor(Math.random() * 100000));

      const poolByDiff =
        chosenDiff === 'beginner'
          ? cleanCountries.filter((c) => (c.population || 0) > 12_000_000)
          : chosenDiff === 'intermediate'
            ? cleanCountries.filter((c) => (c.population || 0) > 2_000_000)
            : cleanCountries;

      const usablePool = poolByDiff.length >= 16 ? poolByDiff : cleanCountries;
      const shuffledCountries = shuffleWithRng(usablePool, rng);
      const shuffledEvents = shuffleWithRng(HISTORICAL_EVENTS, rng);

      const generated: GameQuestion[] = [];
      const roundModes: GameMode[] =
        chosenMode === 'daily'
          ? ['flags', 'capitals', 'chronology', 'map_pinpoint', 'flags', 'capitals', 'chronology', 'map_pinpoint']
          : Array.from({ length: ROUNDS_PER_GAME }, () => chosenMode);

      for (let i = 0; i < roundModes.length; i++) {
        const m = roundModes[i];

        if (m === 'flags' && usablePool.length >= 4) {
          const target = shuffledCountries[i % shuffledCountries.length];
          const distractors = shuffleWithRng(
            usablePool.filter((c) => c.cca3 !== target.cca3),
            rng
          ).slice(0, 3);
          const choices = shuffleWithRng([target, ...distractors], rng);
          generated.push({
            id: `q-flag-${i}-${target.cca3}`,
            mode: 'flags',
            prompt: 'Which sovereign nation flies this flag?',
            flagUrl: target.flagPng,
            options: choices.map((c) => c.name),
            correctIndex: choices.findIndex((c) => c.cca3 === target.cca3),
            targetCountry: target,
            hint1: `Located in ${target.subregion || target.region}.`,
            hint2: `Its capital is ${target.capital[0]} and it begins with "${target.name[0]}".`,
            explanation: `${target.name} (${target.region}) has its capital at ${target.capital[0]}.`,
          });
        } else if (m === 'capitals' && usablePool.length >= 4) {
          const target = shuffledCountries[(i + 5) % shuffledCountries.length];
          const distractors = shuffleWithRng(
            usablePool.filter((c) => c.cca3 !== target.cca3 && c.capital[0] !== target.capital[0]),
            rng
          ).slice(0, 3);
          const choices = shuffleWithRng([target, ...distractors], rng);
          generated.push({
            id: `q-cap-${i}-${target.cca3}`,
            mode: 'capitals',
            prompt: `What is the capital of ${target.name}?`,
            subtitle: `${target.region} · ${target.subregion}`,
            options: choices.map((c) => c.capital[0]),
            correctIndex: choices.findIndex((c) => c.cca3 === target.cca3),
            targetCountry: target,
            hint1: `Subregion: ${target.subregion || target.region}.`,
            hint2: `Starts with the letter "${target.capital[0]?.[0] || ''}".`,
            explanation: `${target.capital[0]} is the capital of ${target.name}.`,
          });
        } else if (m === 'map_pinpoint' && usablePool.length >= 4) {
          // Ensure target exists in Natural Earth countries-50m features
          const mappable = usablePool.filter((c) =>
            mapFeatures.some((f) => String(f.id ?? '').padStart(3, '0') === c.ccn3.padStart(3, '0'))
          );
          const pickPool = mappable.length >= 4 ? mappable : usablePool;
          const target = pickPool[(i * 7 + 3) % pickPool.length];
          generated.push({
            id: `q-map-${i}-${target.cca3}`,
            mode: 'map_pinpoint',
            prompt: `Locate ${target.name} on the world atlas map.`,
            subtitle: 'Click the territory directly on the map below',
            options: [],
            correctIndex: 0,
            targetCountry: target,
            hint1: `Region: ${target.continents?.[0] || target.region} (${target.subregion}).`,
            hint2: `Capital city: ${target.capital[0]} · Coordinates near ${Math.round(target.latlng[0])}° lat, ${Math.round(target.latlng[1])}° lng.`,
            explanation: `${target.name} sits in ${target.subregion || target.region}, with its capital at ${target.capital[0]}.`,
          });
        } else {
          // Chronology Duel
          const evA = shuffledEvents[i % shuffledEvents.length];
          const poolOthers = shuffledEvents.filter((e) => e.id !== evA.id && e.year !== evA.year);
          const picks = shuffleWithRng(poolOthers, rng).slice(0, 3);
          const group = [evA, ...picks];
          const earliest = group.reduce((best, cur) => (cur.year < best.year ? cur : best), group[0]);
          const orderedChoices = shuffleWithRng(group, rng);
          generated.push({
            id: `q-chrono-${i}-${earliest.id}`,
            mode: 'chronology',
            prompt: 'Which of these historical turning points happened FIRST?',
            subtitle: 'Compare eras & centuries across world history',
            options: orderedChoices.map((e) => `${e.title} (${e.region})`),
            correctIndex: orderedChoices.findIndex((e) => e.id === earliest.id),
            hint1: `The earliest event belongs to the ${earliest.era} era (${earliest.century}).`,
            hint2: `Occurred around ${earliest.yearLabel} in ${earliest.region}.`,
            explanation: `${earliest.title} occurred earliest (${earliest.yearLabel}): ${earliest.summary}`,
          });
        }
      }

      return generated;
    },
    [cleanCountries, mapFeatures]
  );

  const currentQ = questions[currentIdx] || null;
  const secondsPerRound = difficulty === 'beginner' ? 35 : difficulty === 'intermediate' ? 25 : 18;

  const startNewGame = useCallback(
    (chosenMode = mode, chosenDiff = difficulty) => {
      const built = buildQuestions(chosenMode, chosenDiff);
      setQuestions(built);
      setCurrentIdx(0);
      setScore(0);
      setStreak(0);
      setBestSessionStreak(0);
      setCorrectCount(0);
      setHintTier(0);
      setEliminatedIndices([]);
      setSelectedChoice(null);
      setMapClickedName(null);
      setMapHitCorrect(null);
      setTimeLeft(chosenDiff === 'beginner' ? 35 : chosenDiff === 'intermediate' ? 25 : 18);
      setPhase('PLAYING');
    },
    [buildQuestions, difficulty, mode]
  );

  const finishGame = useCallback(
    (finalScore: number, finalCorrect: number, finalStreak: number) => {
      playTone('finish');
      setPhase('GAME_OVER');
      setStats((prev) => {
        const next: StoredGameStats = {
          bestScore: Math.max(prev.bestScore, finalScore),
          gamesPlayed: prev.gamesPlayed + 1,
          bestStreak: Math.max(prev.bestStreak, finalStreak),
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      if (onRecordQuizScore) {
        void onRecordQuizScore({
          category: MODE_CARDS.find((m) => m.id === mode)?.title || 'World Challenge',
          difficulty,
          score: finalCorrect,
          total: questions.length || ROUNDS_PER_GAME,
          mode: mode === 'daily' ? 'daily' : mode === 'map_pinpoint' ? 'map' : 'standard',
        });
      }
    },
    [difficulty, mode, onRecordQuizScore, playTone, questions.length]
  );

  const advanceRound = useCallback(() => {
    if (currentIdx + 1 >= questions.length) {
      finishGame(score, correctCount, bestSessionStreak);
    } else {
      setCurrentIdx((i) => i + 1);
      setHintTier(0);
      setEliminatedIndices([]);
      setSelectedChoice(null);
      setMapClickedName(null);
      setMapHitCorrect(null);
      setTimeLeft(secondsPerRound);
      setPhase('PLAYING');
    }
  }, [bestSessionStreak, correctCount, currentIdx, finishGame, questions.length, score, secondsPerRound]);

  const handleAnswerChoice = useCallback(
    (idx: number) => {
      if (phase !== 'PLAYING' || !currentQ || selectedChoice !== null) return;
      setSelectedChoice(idx);
      const isRight = idx === currentQ.correctIndex;
      if (isRight) {
        const hintPenalty = hintTier * 15;
        const speedBonus = Math.round(timeLeft * 2);
        const earned = Math.max(40, 100 + speedBonus - hintPenalty + streak * 15);
        setScore((s) => s + earned);
        setCorrectCount((c) => c + 1);
        setStreak((st) => {
          const next = st + 1;
          setBestSessionStreak((b) => Math.max(b, next));
          return next;
        });
        playTone('correct');
      } else {
        setStreak(0);
        playTone('wrong');
      }
      setPhase('ROUND_SUMMARY');
    },
    [currentQ, hintTier, phase, playTone, selectedChoice, streak, timeLeft]
  );

  const handleMapFeaturePick = useCallback(
    (feat: CountryFeature) => {
      if (phase !== 'PLAYING' || !currentQ || currentQ.mode !== 'map_pinpoint' || mapHitCorrect !== null) {
        return;
      }
      const ccn3 = feat.id !== undefined && feat.id !== null ? String(feat.id).padStart(3, '0') : '';
      const rawName = (feat.properties?.name || '').trim();
      const matched = countryByCcn3.get(ccn3) || countryByCcn3.get(rawName.toLowerCase());
      const target = currentQ.targetCountry;
      const isRight = Boolean(
        target &&
          ((ccn3 && ccn3 === target.ccn3.padStart(3, '0')) ||
            (matched && matched.cca3 === target.cca3) ||
            rawName.toLowerCase() === target.name.toLowerCase())
      );

      setMapClickedName(matched?.name || rawName || 'Unknown Territory');
      setMapHitCorrect(isRight);
      if (isRight) {
        const earned = Math.max(50, 120 + Math.round(timeLeft * 2) - hintTier * 15 + streak * 15);
        setScore((s) => s + earned);
        setCorrectCount((c) => c + 1);
        setStreak((st) => {
          const next = st + 1;
          setBestSessionStreak((b) => Math.max(b, next));
          return next;
        });
        playTone('correct');
      } else {
        setStreak(0);
        playTone('wrong');
      }
      setPhase('ROUND_SUMMARY');
    },
    [countryByCcn3, currentQ, hintTier, mapHitCorrect, phase, playTone, streak, timeLeft]
  );

  const triggerHint = useCallback(() => {
    if (phase !== 'PLAYING' || !currentQ || hintTier >= 3) return;
    const nextTier = (hintTier + 1) as 1 | 2 | 3;
    setHintTier(nextTier);
    playTone('hint');
    if (nextTier === 3 && currentQ.options.length === 4) {
      const wrongIndices = [0, 1, 2, 3].filter((idx) => idx !== currentQ.correctIndex);
      setEliminatedIndices(wrongIndices.slice(0, 2));
    }
  }, [currentQ, hintTier, phase, playTone]);

  // Countdown Timer during PLAYING phase
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setStreak(0);
          playTone('wrong');
          if (currentQ?.mode === 'map_pinpoint') {
            setMapHitCorrect(false);
            setMapClickedName('Time Expired');
          } else {
            setSelectedChoice(-1);
          }
          setPhase('ROUND_SUMMARY');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [currentQ?.mode, phase, playTone]);

  // Keyboard shortcuts (1-4 Choose · H Hint · P Pause · M Mute · Enter/Space Start or Next)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (key === 'm') {
        setMuted((m) => !m);
      } else if (key === 'p' && (phase === 'PLAYING' || phase === 'PAUSED')) {
        setPhase((p) => (p === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
      } else if (key === 'h' && phase === 'PLAYING') {
        triggerHint();
      } else if ((e.key === 'Enter' || e.key === ' ') && phase === 'TITLE_MENU') {
        e.preventDefault();
        startNewGame();
      } else if ((e.key === 'Enter' || e.key === ' ') && phase === 'ROUND_SUMMARY') {
        e.preventDefault();
        advanceRound();
      } else if (phase === 'PLAYING' && currentQ && currentQ.options.length > 0) {
        const num = Number(e.key);
        if (num >= 1 && num <= currentQ.options.length) {
          const idx = num - 1;
          if (!eliminatedIndices.includes(idx)) {
            handleAnswerChoice(idx);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advanceRound, currentQ, eliminatedIndices, handleAnswerChoice, phase, startNewGame, triggerHint]);

  return (
    <div className="space-y-6">
      {/* Compact Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700/60 pb-4">
        <div>
          <p className="text-xs font-semibold text-[#C99A2E]">
            Interactive Educational Game · Ministry of Epochs
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold">
            World Knowledge Challenge
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1B36] px-3 py-1.5 text-xs font-semibold tabular-nums">
            Best Score: <span className="text-[#C99A2E]">{stats.bestScore}</span>
          </div>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1B36] min-h-[40px] min-w-[40px] hover:border-[#D4AF37]"
            aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
            title={muted ? 'Unmute (M)' : 'Mute (M)'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-[#D4AF37]" />}
          </button>
          {(phase === 'PLAYING' || phase === 'PAUSED') && (
            <button
              type="button"
              onClick={() => setPhase((p) => (p === 'PLAYING' ? 'PAUSED' : 'PLAYING'))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1B36] px-3 min-h-[40px] text-xs font-semibold hover:border-[#D4AF37]"
            >
              {phase === 'PAUSED' ? <Play className="w-3.5 h-3.5 text-[#D4AF37]" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{phase === 'PAUSED' ? 'Resume' : 'Pause'}</span>
            </button>
          )}
        </div>
      </div>

      {/* TITLE MENU */}
      {phase === 'TITLE_MENU' && (
        <section className="rounded-3xl border border-[#D4AF37]/30 bg-[#07142B] text-white p-6 sm:p-10 shadow-xl space-y-8">
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
            {/* Bespoke SVG Astrolabe Crest */}
            <svg
              viewBox="0 0 120 120"
              className="h-24 w-24 sm:h-28 sm:w-28 shrink-0"
              aria-hidden="true"
            >
              <circle cx="60" cy="60" r="54" fill="#0B1F3F" stroke="#D4AF37" strokeWidth="2.5" />
              <circle cx="60" cy="60" r="42" fill="none" stroke="#D4AF37" strokeOpacity="0.45" strokeDasharray="4 4" />
              <ellipse cx="60" cy="60" rx="42" ry="18" fill="none" stroke="#E7C86E" strokeWidth="1.5" transform="rotate(-22 60 60)" />
              <polygon points="60,14 66,54 106,60 66,66 60,106 54,66 14,60 54,54" fill="#D4AF37" />
              <circle cx="60" cy="60" r="7" fill="#07142B" stroke="#E7C86E" strokeWidth="2" />
            </svg>

            <div className="space-y-2 text-center md:text-left">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E7C86E]">
                8-Round Interactive Challenge · Real Verified Atlas & History Data
              </p>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold">
                Test Your Mastery of World Borders, Flags & Chronology
              </h2>
              <p className="text-sm text-slate-300 max-w-2xl">
                Choose a specialized discipline or enter the Daily Gauntlet. Earn streak multipliers, reveal progressive hints, and pinpoint territories directly on the world map.
              </p>
            </div>
          </div>

          {/* Mode Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {MODE_CARDS.map((card) => {
              const Icon = card.icon;
              const selected = mode === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setMode(card.id)}
                  className={`text-left rounded-2xl border p-4 min-h-[100px] flex flex-col justify-between transition-transform duration-150 ${
                    selected
                      ? 'border-[#D4AF37] bg-[#142F5C] scale-[1.01]'
                      : 'border-white/15 bg-[#0B1D3B] hover:border-[#D4AF37]/60'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${selected ? 'text-[#E7C86E]' : 'text-slate-400'}`} />
                  <div className="mt-3">
                    <p className="text-sm font-bold text-white">{card.title}</p>
                    <p className="text-[11px] text-slate-300 mt-0.5">{card.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Difficulty + Primary Start CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-300 mr-1">Difficulty:</span>
              {(['beginner', 'intermediate', 'scholar'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`rounded-xl px-3.5 py-2 min-h-[40px] text-xs font-semibold capitalize transition-colors ${
                    difficulty === d
                      ? 'bg-[#D4AF37] text-[#07142B]'
                      : 'border border-white/20 text-slate-200 hover:border-[#D4AF37]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => startNewGame(mode, difficulty)}
              disabled={cleanCountries.length < 10}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-7 py-3 min-h-[48px] text-sm font-bold text-[#07142B] hover:bg-[#E7C86E] disabled:opacity-50 transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Challenge</span>
            </button>
          </div>

          <p className="text-center text-[11px] text-slate-400">
            1-4 Choose · H Hint · P Pause · M Mute · Enter Start/Next
          </p>
        </section>
      )}

      {/* PAUSED OVERLAY */}
      {phase === 'PAUSED' && (
        <section className="rounded-3xl border border-[#D4AF37]/40 bg-[#07142B] text-white p-10 text-center space-y-5 shadow-xl">
          <Pause className="w-10 h-10 text-[#D4AF37] mx-auto" />
          <h2 className="font-serif-editorial text-3xl font-bold">Challenge Paused</h2>
          <p className="text-sm text-slate-300">
            Round {currentIdx + 1} of {questions.length} · Score {score} pts
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setPhase('PLAYING')}
              className="rounded-xl bg-[#D4AF37] px-6 py-2.5 min-h-[44px] text-sm font-bold text-[#07142B]"
            >
              Resume Round
            </button>
            <button
              type="button"
              onClick={() => setPhase('TITLE_MENU')}
              className="rounded-xl border border-white/25 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white"
            >
              Quit to Menu
            </button>
          </div>
        </section>
      )}

      {/* PLAYING OR ROUND SUMMARY */}
      {(phase === 'PLAYING' || phase === 'ROUND_SUMMARY') && currentQ && (
        <section className="rounded-3xl border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-[#0B1B36] p-5 sm:p-8 shadow-sm space-y-6">
          {/* HUD Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-700/60 pb-4 text-xs font-semibold tabular-nums">
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-[#07142B] px-3 py-1.5 text-[#E7C86E]">
                Round {currentIdx + 1} / {questions.length}
              </span>
              <span>Score: {score}</span>
              <span className="text-[#C99A2E]">Streak: {streak}x</span>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`rounded-lg px-3 py-1.5 ${
                  timeLeft <= 6
                    ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                    : 'bg-slate-100 dark:bg-[#142F5C]'
                }`}
              >
                {timeLeft}s
              </span>
              {phase === 'PLAYING' && (
                <button
                  type="button"
                  onClick={triggerHint}
                  disabled={hintTier >= 3}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/50 px-3 py-1.5 min-h-[36px] text-xs font-semibold hover:bg-[#D4AF37]/10 disabled:opacity-45"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Hint ({hintTier}/3)</span>
                </button>
              )}
            </div>
          </div>

          {/* Prompt + Flag if applicable */}
          <div className="flex flex-col md:flex-row items-center gap-6">
            {currentQ.flagUrl && (
              <img
                src={currentQ.flagUrl}
                alt="Flag challenge prompt"
                className="w-44 h-28 object-cover rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm shrink-0"
              />
            )}
            <div className="space-y-1.5 text-center md:text-left">
              {currentQ.subtitle && (
                <p className="text-xs font-semibold text-[#C99A2E]">{currentQ.subtitle}</p>
              )}
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold leading-snug">
                {currentQ.prompt}
              </h2>
            </div>
          </div>

          {/* Progressive Hints Revealed */}
          {hintTier > 0 && (
            <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#FFFBEB] dark:bg-[#13264A] p-3.5 text-xs space-y-1">
              <p className="font-semibold text-[#B5851F] dark:text-[#E7C86E]">
                Clue 1: {currentQ.hint1}
              </p>
              {hintTier >= 2 && (
                <p className="text-slate-700 dark:text-slate-200">
                  Clue 2: {currentQ.hint2}
                </p>
              )}
            </div>
          )}

          {/* Multiple Choice Options OR Map Pinpoint SVG */}
          {currentQ.mode !== 'map_pinpoint' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.options.map((opt, idx) => {
                const isEliminated = eliminatedIndices.includes(idx);
                const isChosen = selectedChoice === idx;
                const isCorrect = idx === currentQ.correctIndex;
                const revealed = phase === 'ROUND_SUMMARY';

                let btnClass =
                  'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E2244] hover:border-[#D4AF37]';
                if (isEliminated && !revealed) {
                  btnClass = 'opacity-35 pointer-events-none border-slate-200 dark:border-slate-800';
                } else if (revealed) {
                  if (isCorrect) {
                    btnClass =
                      'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-bold';
                  } else if (isChosen) {
                    btnClass =
                      'border-red-500 bg-red-500/15 text-red-700 dark:text-red-300';
                  } else {
                    btnClass = 'opacity-55 border-slate-200 dark:border-slate-800';
                  }
                }

                return (
                  <button
                    key={opt + idx}
                    type="button"
                    disabled={phase !== 'PLAYING' || isEliminated}
                    onClick={() => handleAnswerChoice(idx)}
                    className={`flex items-center gap-3 rounded-2xl border p-4 min-h-[56px] text-left text-sm transition-colors ${btnClass}`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/25 text-xs font-bold tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-[#DCE8F5] dark:bg-[#07142B]">
              <svg viewBox="0 0 720 380" className="w-full h-auto max-h-[380px] select-none">
                <path
                  d={mapPath({ type: 'Sphere' }) || ''}
                  fill="#0A1D3D"
                  stroke="#D4AF37"
                  strokeWidth={1.1}
                />
                {mapFeatures.map((feat, idx) => {
                  const ccn3 = feat.id !== undefined && feat.id !== null ? String(feat.id).padStart(3, '0') : '';
                  const isTarget =
                    currentQ.targetCountry && ccn3 === currentQ.targetCountry.ccn3.padStart(3, '0');
                  let fill = '#1E3F73';
                  if (phase === 'ROUND_SUMMARY' && isTarget) {
                    fill = '#22C55E';
                  } else if (
                    phase === 'ROUND_SUMMARY' &&
                    mapClickedName &&
                    feat.properties?.name?.toLowerCase() === mapClickedName.toLowerCase() &&
                    !mapHitCorrect
                  ) {
                    fill = '#EF4444';
                  }
                  return (
                    <path
                      key={`${feat.id ?? 'm'}-${idx}`}
                      d={mapPath(feat) || ''}
                      fill={fill}
                      stroke="#7FA2D4"
                      strokeWidth={0.45}
                      className={phase === 'PLAYING' ? 'cursor-pointer hover:fill-[#D4AF37]' : ''}
                      onClick={() => handleMapFeaturePick(feat)}
                    />
                  );
                })}
              </svg>
            </div>
          )}

          {/* Round Feedback & Next Button */}
          {phase === 'ROUND_SUMMARY' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#07142B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p
                  className={`text-xs font-bold uppercase tracking-wider ${
                    (currentQ.mode === 'map_pinpoint'
                      ? mapHitCorrect
                      : selectedChoice === currentQ.correctIndex)
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {currentQ.mode === 'map_pinpoint'
                    ? mapHitCorrect
                      ? `Correct! Located ${currentQ.targetCountry?.name}`
                      : `Missed — selected ${mapClickedName || 'none'}`
                    : selectedChoice === currentQ.correctIndex
                      ? 'Correct!'
                      : 'Incorrect / Time Out'}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {currentQ.explanation}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {currentQ.targetCountry && onSelectCountryOnAtlas && (
                  <button
                    type="button"
                    onClick={() => onSelectCountryOnAtlas(currentQ.targetCountry!)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-600 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold hover:border-[#D4AF37]"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Atlas Profile</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={advanceRound}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#07142B] dark:bg-[#D4AF37] px-5 py-2.5 min-h-[44px] text-xs font-bold text-white dark:text-[#07142B]"
                >
                  <span>{currentIdx + 1 >= questions.length ? 'Finish Challenge' : 'Next Round →'}</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* GAME OVER SUMMARY */}
      {phase === 'GAME_OVER' && (
        <section className="rounded-3xl border border-[#D4AF37]/40 bg-[#07142B] text-white p-8 sm:p-10 text-center space-y-6 shadow-xl">
          <Trophy className="w-12 h-12 text-[#D4AF37] mx-auto" />
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E7C86E]">
              Expedition Complete
            </p>
            <h2 className="font-serif-editorial text-4xl font-bold">{score} Points</h2>
            <p className="text-sm text-slate-300">
              {correctCount} of {questions.length} correct · Best streak {bestSessionStreak}x
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="rounded-2xl border border-white/15 bg-[#0D2143] p-3">
              <p className="text-[11px] text-slate-400">Accuracy</p>
              <p className="text-lg font-bold tabular-nums">
                {questions.length ? Math.round((correctCount / questions.length) * 100) : 0}%
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-[#0D2143] p-3">
              <p className="text-[11px] text-slate-400">All-Time Best</p>
              <p className="text-lg font-bold text-[#E7C86E] tabular-nums">{stats.bestScore}</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-[#0D2143] p-3">
              <p className="text-[11px] text-slate-400">Expeditions</p>
              <p className="text-lg font-bold tabular-nums">{stats.gamesPlayed}</p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startNewGame(mode, difficulty)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-3 min-h-[44px] text-sm font-bold text-[#07142B] hover:bg-[#E7C86E]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('TITLE_MENU')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 min-h-[44px] text-sm font-semibold text-white hover:border-[#D4AF37]"
            >
              <Award className="w-4 h-4 text-[#D4AF37]" />
              <span>Choose Another Mode</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
