import React, { useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  HelpCircle,
  RotateCcw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { HISTORICAL_EVENTS, TIMELINE_ERAS } from '../data/historyTimeline';
import { VERIFIED_QUIZ_BANK } from '../data/quizzes';
import { getDayOfYearIndex } from '../data/dailyDiscovery';
import {
  CountryRecord,
  HistoricalEvent,
  QuizQuestion,
  QuizResultRecord,
  TimelineEra,
} from '../types/platform';

interface LearnTimelineScreenProps {
  countries: CountryRecord[];
  bookmarkedEventIds: Set<string>;
  onToggleBookmarkEvent: (ev: HistoricalEvent) => void;
  onSelectCountryOnAtlas: (country: CountryRecord) => void;
  onRecordQuizScore: (result: Omit<QuizResultRecord, 'ownerId' | 'id'>) => Promise<void>;
  quizHistory: QuizResultRecord[];
  initialEventModal?: HistoricalEvent | null;
}

export const LearnTimelineScreen: React.FC<LearnTimelineScreenProps> = ({
  countries,
  bookmarkedEventIds,
  onToggleBookmarkEvent,
  onSelectCountryOnAtlas,
  onRecordQuizScore,
  quizHistory,
  initialEventModal = null,
}) => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'quiz'>('timeline');

  // Timeline State
  const [selectedEra, setSelectedEra] = useState<'All' | TimelineEra>('All');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [timelineSearch, setTimelineSearch] = useState('');
  const [activeEvent, setActiveEvent] = useState<HistoricalEvent | null>(initialEventModal);

  // Quiz State
  const [quizCategory, setQuizCategory] = useState<
    'All' | 'Geography' | 'Capitals' | 'Flags' | 'World History' | 'Map Challenge'
  >('All');
  const [difficulty, setDifficulty] = useState<'all' | 'beginner' | 'intermediate' | 'scholar'>('all');
  const [quizMode, setQuizMode] = useState<'standard' | 'daily'>('standard');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const regions = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const ev of HISTORICAL_EVENTS) {
      set.add(ev.region.split('·')[0].trim());
    }
    return Array.from(set);
  }, []);

  const filteredEvents = useMemo(() => {
    const q = timelineSearch.trim().toLowerCase();
    return HISTORICAL_EVENTS.filter((ev) => {
      const eraOk = selectedEra === 'All' || ev.era === selectedEra;
      const regOk =
        selectedRegion === 'All' ||
        ev.region.toLowerCase().includes(selectedRegion.toLowerCase());
      const qOk =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q) ||
        ev.century.toLowerCase().includes(q);
      return eraOk && regOk && qOk;
    }).sort((a, b) => a.year - b.year);
  }, [selectedEra, selectedRegion, timelineSearch]);

  // Dynamic verified Flag Questions derived from REST Countries (strictly excluding Israel)
  const flagQuestions: QuizQuestion[] = useMemo(() => {
    const eligible = countries.filter((c) => c.flagPng && c.cca3 !== 'ISR' && c.capital.length > 0);
    if (eligible.length < 12) return [];
    const picks = ['EGY', 'JPN', 'BRA', 'NOR', 'MAR', 'IND', 'KEN', 'PER', 'PSE', 'GRC'];
    const generated: QuizQuestion[] = [];

    picks.forEach((code, idx) => {
      const target = eligible.find((c) => c.cca3 === code);
      if (!target) return;
      const distractors = eligible
        .filter((c) => c.cca3 !== target.cca3 && c.region === target.region)
        .slice(0, 3);
      if (distractors.length < 3) return;
      const options = [target.name, ...distractors.map((d) => d.name)];
      const shift = idx % 4;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      const correctIndex = rotated.indexOf(target.name);

      generated.push({
        id: `flag-${target.cca3}`,
        category: 'Flags',
        difficulty: idx < 4 ? 'beginner' : idx < 7 ? 'intermediate' : 'scholar',
        prompt: `Which ${target.region} nation is represented by the capital ${target.capital[0]} and the official name "${target.officialName}"?`,
        options: rotated,
        correctIndex,
        explanation: `${target.name} (${target.officialName}) has its capital at ${target.capital[0]} in ${target.subregion || target.region}.`,
        sourceLabel: 'World Countries Open Data Directory',
        targetCountryCode: target.cca3,
      });
    });
    return generated;
  }, [countries]);

  const activeQuestions = useMemo(() => {
    const combined = [...VERIFIED_QUIZ_BANK, ...flagQuestions];
    if (quizMode === 'daily') {
      const start = getDayOfYearIndex(combined.length);
      const picked: QuizQuestion[] = [];
      for (let i = 0; i < Math.min(5, combined.length); i++) {
        picked.push(combined[(start + i) % combined.length]);
      }
      return picked;
    }

    return combined.filter((q) => {
      const catOk = quizCategory === 'All' || q.category === quizCategory;
      const diffOk = difficulty === 'all' || q.difficulty === difficulty;
      return catOk && diffOk;
    });
  }, [flagQuestions, quizCategory, difficulty, quizMode]);

  const currentQuestion = activeQuestions[currentIdx] || null;
  const activeFlagCountry = useMemo(() => {
    if (!currentQuestion || currentQuestion.category !== 'Flags' || !currentQuestion.targetCountryCode) {
      return null;
    }
    return countries.find((c) => c.cca3 === currentQuestion.targetCountryCode) || null;
  }, [currentQuestion, countries]);

  const resetQuiz = (nextMode: 'standard' | 'daily' = quizMode) => {
    setQuizMode(nextMode);
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setQuizFinished(false);
  };

  const handleAnswer = (optionIdx: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQuestion.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = async () => {
    if (currentIdx + 1 < activeQuestions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
      await onRecordQuizScore({
        category: quizMode === 'daily' ? 'Daily Challenge' : quizCategory,
        difficulty: difficulty === 'all' ? 'intermediate' : difficulty,
        score,
        total: activeQuestions.length,
        mode: quizMode,
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Mode Switch */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#B5851F]">Historical Research & Learning</p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#07142B]">
            Timeline Explorer & Quizzes Centre
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Trace turning points from Antiquity to modern climate treaties, or test your knowledge of capitals, borders, and world history.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 min-h-[40px] text-xs font-semibold transition-colors ${
              activeTab === 'timeline' ? 'bg-[#07142B] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Clock className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>Historical Timeline</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quiz')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 min-h-[40px] text-xs font-semibold transition-colors ${
              activeTab === 'quiz' ? 'bg-[#07142B] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Award className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>Quizzes & Learning</span>
          </button>
        </div>
      </section>

      {activeTab === 'timeline' ? (
        <div className="space-y-6">
          {/* Filters */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="search"
                  value={timelineSearch}
                  onChange={(e) => setTimelineSearch(e.target.value)}
                  placeholder="Search events, treaties, centuries..."
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-[#07142B] focus:border-[#07142B] focus:outline-none"
                />
              </div>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                aria-label="Filter timeline by region"
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#07142B] focus:border-[#07142B] focus:outline-none"
              >
                {regions.map((r) => (
                  <option key={r} value={r}>
                    {r === 'All' ? 'All Regions' : r}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedEra('All')}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                  selectedEra === 'All'
                    ? 'bg-[#07142B] text-[#E7C86E]'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All Eras
              </button>
              {TIMELINE_ERAS.map((era) => (
                <button
                  key={era}
                  type="button"
                  onClick={() => setSelectedEra(era)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                    selectedEra === era
                      ? 'bg-[#07142B] text-[#E7C86E]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {era}
                </button>
              ))}
            </div>
          </div>

          {/* Chronological Timeline List */}
          <div className="relative space-y-4 pl-6 sm:pl-8 before:absolute before:left-2.5 sm:before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
            {filteredEvents.map((ev) => {
              const saved = bookmarkedEventIds.has(ev.id);
              return (
                <article
                  key={ev.id}
                  className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-[#C99A2E] transition-colors"
                >
                  <span
                    className="absolute -left-[21px] sm:-left-[25px] top-6 h-3 w-3 rounded-full border-2 border-[#C99A2E] bg-white"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#B5851F] tabular-nums">
                        {ev.yearLabel} · {ev.era} · {ev.region}
                      </p>
                      <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
                        {ev.title}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">{ev.summary}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleBookmarkEvent(ev)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 min-h-[40px] text-xs font-semibold ${
                          saved
                            ? 'border-[#C99A2E] bg-[#07142B] text-[#E7C86E]'
                            : 'border-slate-200 bg-slate-50 text-[#07142B] hover:border-[#C99A2E]'
                        }`}
                      >
                        {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                        <span>{saved ? 'Saved' : 'Bookmark'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveEvent(ev)}
                        className="rounded-xl bg-[#07142B] px-3.5 py-2 min-h-[40px] text-xs font-semibold text-white hover:bg-[#142F5C]"
                      >
                        Inspect Event
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        /* Quizzes & Learning Centre */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-5">
            {/* Category & Difficulty Bar */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'Geography', 'Capitals', 'Flags', 'World History', 'Map Challenge'] as const).map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setQuizCategory(cat);
                          setQuizMode('standard');
                          setCurrentIdx(0);
                          setSelectedOption(null);
                          setScore(0);
                          setQuizFinished(false);
                        }}
                        className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold ${
                          quizMode === 'standard' && quizCategory === cat
                            ? 'bg-[#07142B] text-[#E7C86E]'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => resetQuiz('daily')}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 min-h-[36px] text-xs font-semibold ${
                    quizMode === 'daily'
                      ? 'border-[#C99A2E] bg-[#07142B] text-[#E7C86E]'
                      : 'border-[#C99A2E] bg-[#FFFBEB] text-[#07142B]'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5 text-[#B5851F]" aria-hidden="true" />
                  <span>Daily Challenge (5Q)</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 font-medium">Difficulty:</span>
                {(['all', 'beginner', 'intermediate', 'scholar'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setDifficulty(lvl);
                      resetQuiz('standard');
                    }}
                    className={`px-2.5 py-1 rounded-md capitalize font-medium ${
                      difficulty === lvl
                        ? 'bg-[#142F5C] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Quiz Card */}
            {quizFinished ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs text-center space-y-4">
                <Award className="w-10 h-10 text-[#C99A2E] mx-auto" aria-hidden="true" />
                <h2 className="font-serif-editorial text-3xl font-bold text-[#07142B]">
                  Session Complete
                </h2>
                <p className="text-base text-slate-700 tabular-nums">
                  You scored <span className="font-bold text-[#07142B]">{score}</span> out of{' '}
                  <span className="font-bold text-[#07142B]">{activeQuestions.length}</span>
                </p>
                <button
                  type="button"
                  onClick={() => resetQuiz(quizMode)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#07142B] px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white hover:bg-[#142F5C]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Play Again</span>
                </button>
              </div>
            ) : currentQuestion ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span className="font-semibold text-[#B5851F]">
                    {currentQuestion.category} · {currentQuestion.difficulty}
                  </span>
                  <span>
                    Question {currentIdx + 1} of {activeQuestions.length} · Score: {score}
                  </span>
                </div>

                {activeFlagCountry && (
                  <div className="flex justify-center py-2">
                    <img
                      src={activeFlagCountry.flagSvg || activeFlagCountry.flagPng}
                      alt="Identify this national flag"
                      className="h-24 w-auto rounded-xl border border-slate-200 shadow-xs"
                    />
                  </div>
                )}

                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#07142B] leading-snug">
                  {currentQuestion.prompt}
                </h2>

                <div className="grid grid-cols-1 gap-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const isPicked = selectedOption === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    let cls =
                      'border-slate-200 bg-slate-50 text-[#07142B] hover:border-[#07142B] hover:bg-white';
                    if (selectedOption !== null) {
                      if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                      else if (isPicked) cls = 'border-rose-400 bg-rose-50 text-rose-950';
                      else cls = 'border-slate-200 bg-slate-50 text-slate-400';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={selectedOption !== null}
                        onClick={() => handleAnswer(idx)}
                        className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 min-h-[48px] text-left text-sm font-medium transition-colors ${cls}`}
                      >
                        <span>{opt}</span>
                        {selectedOption !== null && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        )}
                        {selectedOption !== null && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                    <p className="text-xs font-semibold text-[#07142B]">
                      {selectedOption === currentQuestion.correctIndex ? 'Correct' : 'Explanation'}
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-slate-500">
                        Source: {currentQuestion.sourceLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          void handleNextQuestion();
                        }}
                        className="rounded-xl bg-[#07142B] px-4 py-2 min-h-[40px] text-xs font-semibold text-white hover:bg-[#142F5C]"
                      >
                        {currentIdx + 1 < activeQuestions.length ? 'Next Question →' : 'Finish Quiz'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                No questions matched the selected difficulty filter. Switch difficulty to “All” to explore more challenges.
              </div>
            )}
          </div>

          {/* Learning Progress Sidebar */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
              Recent Quiz Progress
            </h3>
            {quizHistory.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                Complete any quiz or Daily Challenge to track your scores here. Sign in with Google to sync progress across devices.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {quizHistory.slice(0, 8).map((item, idx) => (
                  <li key={item.id || idx} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#07142B]">{item.category}</p>
                      <p className="text-slate-500 capitalize">
                        {item.mode} · {item.difficulty}
                      </p>
                    </div>
                    <span className="font-bold tabular-nums text-[#142F5C]">
                      {item.score}/{item.total}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}

      {/* Historical Event Detail Modal */}
      {activeEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveEvent(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#B5851F] tabular-nums">
                  {activeEvent.yearLabel} · {activeEvent.era} · {activeEvent.century}
                </p>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#07142B] mt-1">
                  {activeEvent.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveEvent(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                aria-label="Close event details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{activeEvent.details}</p>

            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500">Historical Connections</p>
              <div className="flex flex-wrap gap-1.5">
                {activeEvent.connections.map((c) => (
                  <span
                    key={c}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-[#07142B]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {activeEvent.relatedCountryCodes.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-500">Inspect Related Countries on Atlas</p>
                <div className="flex flex-wrap gap-2">
                  {activeEvent.relatedCountryCodes.map((code) => {
                    const match = countries.find((c) => c.cca3 === code);
                    if (!match) return null;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          onSelectCountryOnAtlas(match);
                          setActiveEvent(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-[#07142B] hover:border-[#C99A2E]"
                      >
                        <Globe className="w-3.5 h-3.5 text-[#C99A2E]" aria-hidden="true" />
                        <span>{match.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500">References & Further Reading</p>
              <div className="flex flex-wrap gap-3">
                {activeEvent.sources.map((src) => (
                  <a
                    key={src.label}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#142F5C] hover:underline"
                  >
                    <span>{src.label}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
