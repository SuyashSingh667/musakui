import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Sparkles,
  Brush,
  Search,
  Route,
  Layers,
  ScrollText,
  Sun,
  Moon,
  User as UserIcon,
  Settings,
} from 'lucide-react';
import { auth } from './core/firebase';
import {
  loadCloudProgress,
  mergeProgress,
  saveCloudProgress,
} from './core/cloudSync';
import { loadDatasets, type LoadedDatasets } from './data/stores';
import {
  createCard,
  getEligibleReviewKanji,
  loadProgress,
  markQuizReviewed,
  pickReviewQuizBatch,
  saveProgress,
  scheduleCard,
  updateStreak,
} from './core/srs';
import type { GradeRating, JlptLevel, KanjiEntry, UserProgress } from './types/chirami';
import {
  N3_GRAMMAR_PATTERNS,
  N4_GRAMMAR_PATTERNS,
  N5_GRAMMAR_PATTERNS,
} from './data/grammarPatterns';
import { TodayView } from './features/TodayView';
import { StudioView } from './features/StudioView';
import { SearchView } from './features/SearchView';
import { GrammarView } from './features/GrammarView';
import { PathView } from './features/PathView';
import { ReviewQuizView } from './features/ReviewQuizView';
import { ScrollView } from './features/ScrollView';
import { AuthModal } from './features/AuthModal';
import { SettingsModal } from './features/SettingsModal';

type Tab = 'today' | 'studio' | 'grammar' | 'path' | 'scroll' | 'search' | 'review';
type ThemePref = 'light' | 'dark';

export default function App() {
  const [data, setData] = useState<LoadedDatasets | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>(() => {
    const hash = window.location.hash.replace('#', '') as Tab;
    const valid: Tab[] = ['today', 'path', 'studio', 'scroll', 'grammar', 'search'];
    return valid.includes(hash) ? hash : 'today';
  });
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeKanji, setActiveKanji] = useState<KanjiEntry | null>(null);
  const [reviewBatch, setReviewBatch] = useState<KanjiEntry[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [grammarWidgetLevel, setGrammarWidgetLevel] = useState<JlptLevel>(() => {
    try {
      const saved = localStorage.getItem('musakui_grammar_widget_level_v1') as JlptLevel | null;
      if (saved && ['N5', 'N4', 'N3', 'N2', 'N1'].includes(saved)) return saved;
    } catch {}
    return 'N5';
  });
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const hydratedUidRef = useRef<string | null>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const [theme, setTheme] = useState<ThemePref>(() => {
    try {
      const saved = localStorage.getItem('color-scheme');
      if (saved === 'light' || saved === 'dark') return saved;
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch {}
    return 'light';
  });

  useEffect(() => {
    loadDatasets()
      .then((loaded) => {
        setData(loaded);
        let initial: KanjiEntry | undefined;
        try {
          const savedChar = localStorage.getItem('chirami_active_kanji_v1');
          if (savedChar) initial = loaded.kanjiByChar.get(savedChar);
        } catch {}
        if (!initial) {
          initial =
            loaded.kanji.find((k) => (progress.cards[k.c]?.reps ?? 0) < 1) ??
            loaded.kanji[0];
        }
        setActiveKanji(initial ?? null);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load datasets');
      });
  }, []);

  useEffect(() => {
    if (!activeKanji) return;
    try {
      localStorage.setItem('chirami_active_kanji_v1', activeKanji.c);
    } catch {}
  }, [activeKanji]);

  useEffect(() => {
    document.documentElement.classList.toggle('today-page', tab === 'today');
    return () => {
      document.documentElement.classList.remove('today-page');
    };
  }, [tab]);

  useEffect(() => {
    saveProgress(progress);
    const handler = (
      window as unknown as {
        webkit?: {
          messageHandlers?: {
            musakuiWidget?: { postMessage: (msg: unknown) => void };
          };
        };
      }
    ).webkit?.messageHandlers?.musakuiWidget;
    if (handler) {
      const practicedCards = Object.values(progress.cards)
        .filter((c) => c.reps >= 1 && !c.id.startsWith('kana:'))
        .map((c) => {
          const entry = data?.kanjiByChar.get(c.id);
          return {
            c: c.id,
            l: entry?.level ?? 'N5',
            m: entry?.meanings.en?.slice(0, 2).join(', ') ?? '',
            r: entry?.on?.[0] ?? entry?.kun?.[0] ?? '',
            q: c.nextQuizAt ?? 0,
          };
        });
      const nextReading =
        activeKanji?.on?.[0] ?? activeKanji?.kun?.[0] ?? '';
      const grammarPatterns = [
        ...N5_GRAMMAR_PATTERNS.map((g) => ({
          id: g.id,
          l: 'N5',
          g: g.group,
          p: g.pattern,
          m: g.meaning,
          j: g.example?.ja ?? '',
          e: g.example?.en ?? '',
        })),
        ...N4_GRAMMAR_PATTERNS.map((g) => ({
          id: g.id,
          l: 'N4',
          g: g.group,
          p: g.pattern,
          m: g.meaning,
          j: g.example?.ja ?? '',
          e: g.example?.en ?? '',
        })),
        ...N3_GRAMMAR_PATTERNS.map((g) => ({
          id: g.id,
          l: 'N3',
          g: g.group,
          p: g.pattern,
          m: g.meaning,
          j: g.example?.ja ?? '',
          e: g.example?.en ?? '',
        })),
      ];
      handler.postMessage({
        learnedCount: practicedCards.length,
        streakDays: progress.streakDays,
        nextKanji: activeKanji?.c ?? '日',
        nextMeaning: activeKanji?.meanings.en?.slice(0, 2).join(', ') ?? 'Day, Sun',
        nextReading,
        practicedCards,
        grammarWidgetLevel,
        grammarPatterns,
      });
    }
    if (!user || hydratedUidRef.current !== user.uid) return;
    setSyncStatus('syncing');
    const timer = window.setTimeout(() => {
      saveCloudProgress(user.uid, progress)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }, 600);
    return () => window.clearTimeout(timer);
  }, [progress, user, data, grammarWidgetLevel]);

  const handleChangeGrammarWidgetLevel = (lvl: JlptLevel) => {
    setGrammarWidgetLevel(lvl);
    try {
      localStorage.setItem('musakui_grammar_widget_level_v1', lvl);
    } catch {}
  };

  const syncUserProgress = async (u: User) => {
    setSyncStatus('syncing');
    try {
      const remote = await loadCloudProgress(u.uid);
      const merged = remote
        ? mergeProgress(progressRef.current, remote)
        : progressRef.current;
      hydratedUidRef.current = u.uid;
      setProgress(merged);
      saveProgress(merged);
      await saveCloudProgress(u.uid, merged);
      setSyncStatus('synced');
    } catch {
      hydratedUidRef.current = u.uid;
      setSyncStatus('error');
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        void syncUserProgress(u);
      } else {
        hydratedUidRef.current = null;
        setSyncStatus('idle');
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', theme);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const next: ThemePref = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('color-scheme', next);
    } catch {}
  };

  const handleGradeCard = (char: string, rating: GradeRating) => {
    setProgress((prev) => {
      const existing = prev.cards[char] ?? createCard(char);
      const updatedCard = scheduleCard(existing, rating);
      const withStreak = updateStreak(prev);
      return {
        ...withStreak,
        cards: { ...withStreak.cards, [char]: updatedCard },
      };
    });
  };

  const handleGradeReviewQuiz = (char: string, rating: GradeRating) => {
    setProgress((prev) => {
      const existing = prev.cards[char] ?? createCard(char);
      const updatedCard = markQuizReviewed(existing, rating);
      const withStreak = updateStreak(prev);
      return {
        ...withStreak,
        cards: { ...withStreak.cards, [char]: updatedCard },
      };
    });
  };

  const navigate = (nextTab: Tab, kanji?: KanjiEntry) => {
    if (kanji) setActiveKanji(kanji);
    setTab(nextTab);
    if (nextTab === 'today') {
      window.history.replaceState({ tab: 'today' }, '', '#today');
    } else {
      window.history.replaceState({ tab: 'today' }, '', '#today');
      window.history.pushState(
        { tab: nextTab, kanjiChar: kanji?.c },
        '',
        `#${nextTab}`,
      );
    }
  };

  useEffect(() => {
    if (!window.history.state?.tab) {
      if (tab !== 'today') {
        window.history.replaceState({ tab: 'today' }, '', '#today');
        window.history.pushState({ tab }, '', `#${tab}`);
      } else {
        window.history.replaceState({ tab: 'today' }, '', '#today');
      }
    }
    const onPopState = () => {
      setTab('today');
      window.history.replaceState({ tab: 'today' }, '', '#today');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const startReviewQuiz = () => {
    if (!data) return;
    const eligible = getEligibleReviewKanji(progress, data.kanji);
    setReviewBatch(pickReviewQuizBatch(eligible, 10));
    navigate('review');
  };

  const handleStrokeDrawn = () => {
    setProgress((prev) => ({
      ...prev,
      totalStrokesDrawn: prev.totalStrokesDrawn + 1,
    }));
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-8 max-w-md text-center space-y-3">
          <h1 className="font-display text-xl font-bold text-[var(--vermilion)]">
            Unable to load Musakui assets
          </h1>
          <p className="text-sm text-[var(--muted)]">{error}</p>
        </div>
      </div>
    );
  }

  if (!data || !activeKanji) {
    return (
      <div className="min-h-screen washi-grain flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="font-mincho text-5xl animate-pulse">墨</div>
          <div className="text-xs font-medium tracking-widest uppercase text-[var(--muted)]">
            Preparing Washi &amp; Ink…
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: Tab; label: string; icon: typeof Sparkles }[] = [
    { id: 'today', label: 'Today', icon: Sparkles },
    { id: 'path', label: 'Path', icon: Route },
    { id: 'studio', label: 'Studio', icon: Brush },
    { id: 'scroll', label: 'Scroll', icon: ScrollText },
    { id: 'grammar', label: 'Grammar', icon: Layers },
    { id: 'search', label: 'Search', icon: Search },
  ];

  return (
    <div
      className={`washi-grain flex flex-col ${
        tab === 'today'
          ? 'h-[100dvh] sm:min-h-screen sm:h-auto overflow-hidden sm:overflow-visible'
          : 'min-h-screen'
      }`}
    >
      {/* Top Bar */}
      <header className="sm:sticky sm:top-0 z-30 border-b border-[var(--hairline)] bg-[var(--bg)]/85 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="w-full px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('today')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <svg
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="w-9 h-9 text-[var(--ink)]"
            >
              <g
                fill="none"
                stroke="currentColor"
                strokeWidth="5.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M 60 12 C 76 12, 86 20, 86 33 C 86 45, 75 53, 60 53 C 45 53, 34 45, 34 33 C 34 20, 44 12, 60 12 Z" />
                <path d="M 59 16 C 58 27, 59 39, 60 49" />
                <path d="M 38 33 C 51 32, 67 32, 81 33" />
                <path d="M 60 53 C 60 61, 60 68, 60 76" />
                <path d="M 22 74 C 37 75, 51 73, 60 73 C 71 73, 85 74, 98 72" />
                <path d="M 22 74 C 15 72, 10 64, 10 55" />
                <path d="M 27 74 C 21 69, 17 61, 17 53" />
                <path d="M 33 74 C 28 69, 25 63, 25 57" />
                <path d="M 87 73 C 92 69, 95 63, 95 56" />
                <path d="M 93 73 C 99 68, 103 61, 103 53" />
                <path d="M 98 72 C 105 70, 110 63, 110 55" />
                <path d="M 60 76 C 53 89, 41 99, 27 108" />
                <path d="M 60 76 C 68 90, 79 100, 97 107" />
              </g>
            </svg>
            <span className="font-display text-lg font-extrabold tracking-tight">
              Musakui
            </span>
          </button>

          {/* Animated Victorian Pill Nav */}
          <nav className="hidden sm:flex items-center gap-1 rounded-full border-2 border-[var(--hairline)] bg-[var(--surface)] px-2 py-1 shadow-xs">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active ? 'text-[#2b2920]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[var(--gold)] border border-[var(--ink)]/35"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10 font-display tracking-wide text-[13px]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)] text-xs font-semibold cursor-pointer"
              aria-label={user ? 'Account settings' : 'Sign in'}
              title={user ? `Signed in as ${user.email ?? user.displayName}` : 'Sign in to sync progress'}
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  className="w-4 h-4 rounded-full"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <UserIcon className="w-3.5 h-3.5" />
              )}
              <span className="max-w-[84px] truncate">
                {user ? (user.displayName?.split(' ')[0] ?? 'Account') : 'Sign In'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)] cursor-pointer"
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)] cursor-pointer"
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 ${
          tab === 'today'
            ? 'min-h-0 flex flex-col pt-2 pb-[calc(4rem+env(safe-area-inset-bottom))] sm:py-6 sm:pb-8 overflow-hidden sm:overflow-visible'
            : 'pt-2.5 pb-28 sm:py-8 sm:pb-10'
        }`}
      >
        {tab === 'today' && (
          <TodayView
            data={data}
            progress={progress}
            onStartReview={(k) => navigate('studio', k)}
            onOpenReviewQuiz={startReviewQuiz}
          />
        )}
        {tab === 'review' && (
          <ReviewQuizView
            kanjiList={reviewBatch}
            onGradeCard={handleGradeReviewQuiz}
            onClose={() => navigate('today')}
          />
        )}
        {tab === 'studio' && (
          <StudioView
            data={data}
            progress={progress}
            activeKanji={activeKanji}
            onSelectKanji={setActiveKanji}
            onGradeCard={handleGradeCard}
            onStrokeDrawn={handleStrokeDrawn}
          />
        )}
        {tab === 'grammar' && <GrammarView data={data} />}
        {tab === 'path' && (
          <PathView
            data={data}
            progress={progress}
            onOpenKanji={(k) => navigate('studio', k)}
          />
        )}
        {tab === 'scroll' && (
          <ScrollView
            data={data}
            progress={progress}
            onOpenKanji={(k) => navigate('studio', k)}
          />
        )}
        {tab === 'search' && (
          <SearchView
            kanji={data.kanji}
            progress={progress}
            onSelectKanji={(k) => navigate('studio', k)}
          />
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--hairline)] bg-[var(--surface)]/95 backdrop-blur-md px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex justify-around gap-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex-1 min-w-0 flex flex-col items-center gap-0.5 px-1 py-1.5 rounded-xl text-[10px] font-semibold touch-manipulation cursor-pointer ${
                active ? 'text-[var(--vermilion)]' : 'text-[var(--muted)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        user={user}
        syncStatus={syncStatus}
        onSyncNow={() => user && void syncUserProgress(user)}
        learnedCount={
          Object.values(progress.cards).filter(
            (c) => c.reps >= 1 && !c.id.startsWith('kana:'),
          ).length
        }
      />
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        grammarWidgetLevel={grammarWidgetLevel}
        onChangeGrammarWidgetLevel={handleChangeGrammarWidgetLevel}
      />
    </div>
  );
}
