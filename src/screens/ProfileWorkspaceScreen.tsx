import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  BookmarkCheck,
  Clock,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  LogOut,
  Mail,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import {
  BookmarkedEventRecord,
  CountryRecord,
  FavoriteCountryRecord,
  QuizResultRecord,
  SavedArticleRecord,
  SavedComparisonRecord,
} from '../types/platform';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { WorkspaceConfirmRequest } from '../components/WorkspaceConfirmModal';
import {
  createStudySpreadsheet,
  GmailMessageSummary,
  listGmailMessages,
  listGoogleContacts,
  listUserSpreadsheets,
  readSpreadsheetPreview,
  sendGmailMessage,
  SheetFileItem,
  SheetPreviewData,
  WorkspaceContact,
} from '../lib/workspaceApi';

interface ProfileWorkspaceScreenProps {
  user: User | null;
  accessToken: string | null;
  authBusy: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  countries: CountryRecord[];
  favorites: FavoriteCountryRecord[];
  savedArticles: SavedArticleRecord[];
  bookmarkedEvents: BookmarkedEventRecord[];
  savedComparisons: SavedComparisonRecord[];
  quizResults: QuizResultRecord[];
  onRemoveFavorite: (code: string) => Promise<void>;
  onRemoveArticle: (articleId: string) => Promise<void>;
  onRemoveEvent: (eventId: string) => Promise<void>;
  onDeleteComparison: (id: string) => Promise<void>;
  onOpenCountryOnAtlas: (code: string) => void;
  onOpenComparison: (codes: string[]) => void;
  onRequestConfirm: (req: WorkspaceConfirmRequest) => void;
}

export const ProfileWorkspaceScreen: React.FC<ProfileWorkspaceScreenProps> = ({
  user,
  accessToken,
  authBusy,
  onSignIn,
  onSignOut,
  favorites,
  savedArticles,
  bookmarkedEvents,
  savedComparisons,
  quizResults,
  onRemoveFavorite,
  onRemoveArticle,
  onRemoveEvent,
  onDeleteComparison,
  onOpenCountryOnAtlas,
  onOpenComparison,
  onRequestConfirm,
}) => {
  const [sectionTab, setSectionTab] = useState<'saved' | 'sheets' | 'gmail' | 'contacts'>('saved');

  // Workspace states
  const [sheetsList, setSheetsList] = useState<SheetFileItem[]>([]);
  const [sheetPreview, setSheetPreview] = useState<SheetPreviewData | null>(null);
  const [sheetTitle, setSheetTitle] = useState('Ministry of Epochs — Study Notes');
  const [sheetsBusy, setSheetsBusy] = useState(false);

  const [gmailList, setGmailList] = useState<GmailMessageSummary[]>([]);
  const [gmailQuery, setGmailQuery] = useState('');
  const [gmailBusy, setGmailBusy] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('Ministry of Epochs — Research Brief');
  const [composeBody, setComposeBody] = useState(
    'Shared from Ministry of Epochs ("The world is stranger than you think.").\n\nExplore our interactive atlas and companion articles at https://ministryofepochs.wordpress.com/'
  );

  const [contacts, setContacts] = useState<WorkspaceContact[]>([]);
  const [contactsBusy, setContactsBusy] = useState(false);
  const [workspaceStatus, setWorkspaceStatus] = useState<string | null>(null);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  const requireTokenNotice = !accessToken;

  const handleLoadSheets = async () => {
    if (!accessToken) return;
    setSheetsBusy(true);
    setWorkspaceError(null);
    try {
      const files = await listUserSpreadsheets(accessToken);
      setSheetsList(files);
      setWorkspaceStatus(`Loaded ${files.length} Google Sheet(s) from Drive.`);
    } catch (err: unknown) {
      setWorkspaceError(err instanceof Error ? err.message : 'Unable to load Google Sheets.');
    } finally {
      setSheetsBusy(false);
    }
  };

  const handleInspectSheet = async (spreadsheetId: string, tabName?: string) => {
    if (!accessToken) return;
    setSheetsBusy(true);
    setWorkspaceError(null);
    try {
      const preview = await readSpreadsheetPreview(accessToken, spreadsheetId, tabName);
      setSheetPreview(preview);
    } catch (err: unknown) {
      setWorkspaceError(err instanceof Error ? err.message : 'Unable to read spreadsheet.');
    } finally {
      setSheetsBusy(false);
    }
  };

  const handleRequestCreateSheet = () => {
    if (!accessToken) return;
    const rows: (string | number)[][] = [
      ['Type', 'Title / Country', 'Details / Region', 'Reference'],
      ...favorites.map((f) => ['Favorite Country', f.countryName, f.region, f.countryCode]),
      ...savedArticles.map((a) => ['Saved Article', a.title, a.category, a.url]),
      ...bookmarkedEvents.map((e) => ['Timeline Event', e.title, `${e.era} (${e.yearLabel})`, e.eventId]),
    ];
    if (rows.length === 1) {
      rows.push(['Note', 'Ministry of Epochs Atlas Study Sheet', 'No saved bookmarks yet', 'https://ministryofepochs.wordpress.com/']);
    }

    onRequestConfirm({
      title: 'Create Google Sheet in Your Drive?',
      description: `This will create a new Google Spreadsheet titled "${sheetTitle}" containing ${rows.length - 1} row(s) of your saved countries, articles, and timeline events.`,
      details: [
        `Spreadsheet Title: ${sheetTitle}`,
        `Worksheet Tab: Epochs Study Log`,
        `Total Data Rows: ${rows.length - 1}`,
      ],
      confirmLabel: 'Create Google Sheet',
      onConfirm: async () => {
        const res = await createStudySpreadsheet(accessToken, sheetTitle, 'Epochs Study Log', rows);
        setWorkspaceStatus(`Created spreadsheet "${sheetTitle}".`);
        await handleLoadSheets();
        await handleInspectSheet(res.spreadsheetId, 'Epochs Study Log');
      },
    });
  };

  const handleLoadGmail = async () => {
    if (!accessToken) return;
    setGmailBusy(true);
    setWorkspaceError(null);
    try {
      const msgs = await listGmailMessages(accessToken, gmailQuery);
      setGmailList(msgs);
    } catch (err: unknown) {
      setWorkspaceError(err instanceof Error ? err.message : 'Unable to fetch Gmail messages.');
    } finally {
      setGmailBusy(false);
    }
  };

  const handleRequestSendGmail = () => {
    if (!accessToken || !composeTo.trim() || !composeSubject.trim()) return;
    onRequestConfirm({
      title: 'Send Email via Gmail?',
      description: 'Review the recipient and subject below before sending this email from your Gmail account.',
      details: [
        `To: ${composeTo.trim()}`,
        `Subject: ${composeSubject.trim()}`,
        `Preview: ${composeBody.slice(0, 120)}${composeBody.length > 120 ? '...' : ''}`,
      ],
      confirmLabel: 'Send Email',
      onConfirm: async () => {
        await sendGmailMessage(accessToken, {
          to: composeTo,
          subject: composeSubject,
          body: composeBody,
        });
        setWorkspaceStatus(`Email sent cleanly to ${composeTo.trim()}.`);
      },
    });
  };

  const handleLoadContacts = async () => {
    if (!accessToken) return;
    setContactsBusy(true);
    setWorkspaceError(null);
    try {
      const list = await listGoogleContacts(accessToken);
      setContacts(list);
      setWorkspaceStatus(`Loaded ${list.length} contact(s) from Google Contacts.`);
    } catch (err: unknown) {
      setWorkspaceError(err instanceof Error ? err.message : 'Unable to load Google Contacts.');
    } finally {
      setContactsBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Account Card */}
      <section className="rounded-3xl bg-[#07142B] text-white p-6 sm:p-8 border border-[#D4AF37]/25 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#E7C86E]">
            Personal Library & Google Workspace Studio
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold">
            {user ? `Welcome, ${user.displayName || 'Explorer'}` : 'Sign In to Sync & Connect Workspace'}
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            {user
              ? `Signed in as ${user.email}. Your saved countries, articles, timeline bookmarks, comparisons, and quiz progress sync privately to Firebase Firestore.`
              : 'Public browsing works freely without an account. Sign in with Google to save favorites, track quiz history, and export study notes to Google Sheets, Gmail, and Contacts.'}
          </p>
        </div>

        <div className="shrink-0">
          {user ? (
            <div className="flex flex-wrap items-center gap-3">
              {requireTokenNotice && (
                <GoogleSignInButton
                  onClick={() => {
                    void onSignIn();
                  }}
                  disabled={authBusy}
                  label="Reconnect Google Workspace"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  void onSignOut();
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#142F5C] px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white hover:border-[#D4AF37]"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <GoogleSignInButton
              onClick={() => {
                void onSignIn();
              }}
              disabled={authBusy}
            />
          )}
        </div>
      </section>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'saved', label: 'Saved Library & Progress', icon: BookmarkCheck },
          { id: 'sheets', label: 'Google Sheets', icon: FileSpreadsheet },
          { id: 'gmail', label: 'Gmail Research Briefs', icon: Mail },
          { id: 'contacts', label: 'Google Contacts', icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = sectionTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionTab(tab.id as typeof sectionTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 min-h-[44px] text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#07142B] text-white'
                  : 'border border-slate-200 bg-white text-[#07142B] hover:border-[#C99A2E]'
              }`}
            >
              <Icon className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {workspaceStatus && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-950">
          {workspaceStatus}
        </div>
      )}
      {workspaceError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-900">
          {workspaceError}
        </div>
      )}

      {/* TAB 1: Saved Firestore Collections */}
      {sectionTab === 'saved' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Favorite Countries */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
              Favorite Countries ({favorites.length})
            </h2>
            {favorites.length === 0 ? (
              <p className="text-xs text-slate-500">No favorite countries saved yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {favorites.map((fav) => (
                  <li key={fav.countryCode} className="py-2.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenCountryOnAtlas(fav.countryCode)}
                      className="text-left hover:text-[#142F5C] font-semibold text-[#07142B]"
                    >
                      {fav.countryName}{' '}
                      <span className="text-xs font-normal text-slate-500">· {fav.region}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void onRemoveFavorite(fav.countryCode);
                      }}
                      className="p-2 text-slate-400 hover:text-rose-600"
                      aria-label={`Remove ${fav.countryName}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Saved Articles */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
              Saved Articles ({savedArticles.length})
            </h2>
            {savedArticles.length === 0 ? (
              <p className="text-xs text-slate-500">No articles saved yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {savedArticles.map((art) => (
                  <li key={art.articleId} className="py-2.5 flex items-center justify-between gap-2">
                    <a
                      href={art.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#142F5C] hover:underline truncate flex items-center gap-1.5"
                    >
                      <span className="truncate">{art.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        void onRemoveArticle(art.articleId);
                      }}
                      className="p-2 text-slate-400 hover:text-rose-600 shrink-0"
                      aria-label={`Remove ${art.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Bookmarked Timeline Events */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
              Bookmarked Timeline Events ({bookmarkedEvents.length})
            </h2>
            {bookmarkedEvents.length === 0 ? (
              <p className="text-xs text-slate-500">No historical events bookmarked yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {bookmarkedEvents.map((ev) => (
                  <li key={ev.eventId} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#07142B] truncate">{ev.title}</p>
                      <p className="text-xs text-slate-500">
                        {ev.yearLabel} · {ev.era}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void onRemoveEvent(ev.eventId);
                      }}
                      className="p-2 text-slate-400 hover:text-rose-600 shrink-0"
                      aria-label={`Remove ${ev.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Saved Comparisons & Quiz History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
              Saved Comparisons ({savedComparisons.length}) & Quiz Scores ({quizResults.length})
            </h2>

            {savedComparisons.length > 0 && (
              <ul className="divide-y divide-slate-100 text-xs">
                {savedComparisons.map((comp) => (
                  <li key={comp.id} className="py-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenComparison(comp.countryCodes)}
                      className="font-semibold text-[#142F5C] hover:underline text-left"
                    >
                      {comp.title}
                    </button>
                    {comp.id && (
                      <button
                        type="button"
                        onClick={() => {
                          void onDeleteComparison(comp.id!);
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600"
                        aria-label={`Delete ${comp.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {quizResults.length > 0 ? (
              <ul className="divide-y divide-slate-100 text-xs pt-2 border-t border-slate-100">
                {quizResults.slice(0, 6).map((q, idx) => (
                  <li key={q.id || idx} className="py-2 flex items-center justify-between">
                    <span className="text-[#07142B] font-medium">
                      <Clock className="inline w-3.5 h-3.5 mr-1 text-[#C99A2E]" />
                      {q.category} ({q.difficulty})
                    </span>
                    <span className="font-bold tabular-nums text-[#142F5C]">
                      {q.score}/{q.total}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">Complete quizzes to build your learning history.</p>
            )}
          </div>
        </div>
      )}

      {/* Workspace Auth Gate Notice */}
      {sectionTab !== 'saved' && requireTokenNotice && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 space-y-3">
          <p className="font-semibold text-amber-950">
            Google Sign-In Required for Workspace Features
          </p>
          <p className="text-sm text-amber-900">
            For security, Google Workspace access tokens are kept strictly in memory for your active session. Sign in with Google to inspect or export spreadsheets, compose Gmail briefs, or browse Contacts.
          </p>
          <GoogleSignInButton
            onClick={() => {
              void onSignIn();
            }}
            disabled={authBusy}
            label="Authorize Google Workspace"
          />
        </div>
      )}

      {/* TAB 2: Google Sheets */}
      {sectionTab === 'sheets' && !requireTokenNotice && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
              Export Study Sheet & Browse Drive
            </h2>

            <div className="space-y-2 border-b border-slate-100 pb-4">
              <label className="block text-xs font-semibold text-slate-600">
                New Spreadsheet Title
              </label>
              <input
                type="text"
                value={sheetTitle}
                onChange={(e) => setSheetTitle(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 text-sm text-[#07142B]"
              />
              <button
                type="button"
                onClick={handleRequestCreateSheet}
                disabled={sheetsBusy}
                className="w-full rounded-xl bg-[#07142B] px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white hover:bg-[#142F5C]"
              >
                Create Study Sheet From Saved Library
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600">Your Google Sheets</p>
                <button
                  type="button"
                  onClick={() => {
                    void handleLoadSheets();
                  }}
                  disabled={sheetsBusy}
                  className="text-xs font-semibold text-[#142F5C] hover:underline"
                >
                  {sheetsBusy ? 'Loading...' : 'Load Spreadsheets'}
                </button>
              </div>
              <ul className="divide-y divide-slate-100 max-h-64 overflow-y-auto text-xs">
                {sheetsList.map((f) => (
                  <li key={f.id} className="py-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void handleInspectSheet(f.id);
                      }}
                      className="text-left font-medium text-[#07142B] hover:text-[#142F5C] truncate"
                    >
                      {f.name}
                    </button>
                    {f.webViewLink && (
                      <a
                        href={f.webViewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-400 hover:text-[#07142B]"
                        aria-label={`Open ${f.name} in Google Sheets`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            {sheetPreview ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
                      {sheetPreview.title}
                    </h3>
                    <p className="text-xs text-slate-500">Active Tab: {sheetPreview.activeSheet}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sheetPreview.sheetNames.map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => {
                          void handleInspectSheet(sheetPreview.spreadsheetId, tab);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                          tab === sheetPreview.activeSheet
                            ? 'bg-[#07142B] text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto max-h-80">
                  <table className="w-full text-left border-collapse text-xs">
                    <tbody>
                      {sheetPreview.values.map((row, rIdx) => (
                        <tr key={rIdx} className={rIdx === 0 ? 'bg-slate-50 font-semibold' : 'border-t border-slate-100'}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="p-2 border-r border-slate-100 last:border-r-0">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="py-12 text-center text-sm text-slate-500">
                Click “Load Spreadsheets” and pick any Google Sheet to preview its actual worksheet tabs and rows.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Gmail */}
      {sectionTab === 'gmail' && !requireTokenNotice && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
              Recent Gmail Messages
            </h2>
            <div className="flex gap-2">
              <input
                type="search"
                value={gmailQuery}
                onChange={(e) => setGmailQuery(e.target.value)}
                placeholder="Search inbox (e.g., Epochs, history)..."
                className="flex-1 min-h-[42px] rounded-xl border border-slate-300 px-3 text-sm text-[#07142B]"
              />
              <button
                type="button"
                onClick={() => {
                  void handleLoadGmail();
                }}
                disabled={gmailBusy}
                className="rounded-xl bg-[#07142B] px-4 py-2 min-h-[42px] text-xs font-semibold text-white"
              >
                {gmailBusy ? 'Loading...' : 'Load Inbox'}
              </button>
            </div>
            <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto text-xs space-y-1">
              {gmailList.map((m) => (
                <li key={m.id} className="py-2.5 space-y-1">
                  <p className="font-semibold text-[#07142B]">{m.subject}</p>
                  <p className="text-slate-500 truncate">{m.from} · {m.date}</p>
                  <p className="text-slate-600 line-clamp-2">{m.snippet}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
              Send Research Brief via Gmail
            </h2>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">To</label>
                <input
                  type="email"
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  placeholder="recipient@example.com (or pick from Contacts tab)"
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Subject</label>
                <input
                  type="text"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Message</label>
                <textarea
                  rows={5}
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>
              <button
                type="button"
                disabled={!composeTo.trim() || !composeSubject.trim()}
                onClick={handleRequestSendGmail}
                className="inline-flex items-center gap-2 rounded-xl bg-[#07142B] px-5 py-2.5 min-h-[44px] text-xs font-semibold text-white hover:bg-[#142F5C] disabled:opacity-50"
              >
                <Send className="w-4 h-4 text-[#D4AF37]" />
                <span>Review & Send Email</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Google Contacts */}
      {sectionTab === 'contacts' && !requireTokenNotice && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
                Google Contacts Picker
              </h2>
              <p className="text-xs text-slate-500">
                Select any collaborator from your Google Contacts to populate a Gmail research brief recipient.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                void handleLoadContacts();
              }}
              disabled={contactsBusy}
              className="rounded-xl bg-[#07142B] px-4 py-2 min-h-[44px] text-xs font-semibold text-white"
            >
              {contactsBusy ? 'Loading...' : 'Load Contacts'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {contacts.map((c) => (
              <button
                key={c.resourceName}
                type="button"
                onClick={() => {
                  setComposeTo(c.email);
                  setSectionTab('gmail');
                  setWorkspaceStatus(`Selected ${c.name} (${c.email}) for Gmail brief.`);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left hover:border-[#C99A2E] hover:bg-white transition-colors space-y-0.5"
              >
                <p className="font-semibold text-sm text-[#07142B] truncate">{c.name}</p>
                <p className="text-xs text-[#142F5C] truncate">{c.email}</p>
                {c.organization && (
                  <p className="text-[11px] text-slate-500 truncate">{c.organization}</p>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
