import React from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Gift,
  Quote,
  Share2,
  Shuffle,
  Sparkles,
  Target,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { TestAttemptRecord } from '../types/exam';
import { StreakMilestoneBadge } from './StreakMilestoneBadge';
import { StreakReminderBanner } from './StreakReminderBanner';

export interface StreakMilestone {
  days: number;
  title: string;
  reward: string;
  xpBonus: number;
  examFocus: string;
  unlockedStudyTip: string;
}

export const STREAK_MILESTONES: StreakMilestone[] = [
  {
    days: 1,
    title: 'First Shift Starter',
    reward: 'Day-1 Starter Crest',
    xpBonus: 50,
    examFocus: 'Starts your daily clinical recall routine with a single completed test or sprint.',
    unlockedStudyTip:
      'High-Yield Tip: Lavender EDTA tubes chelate Ca²⁺ for CBC/HbA1c; Light Blue 3.2% Sodium Citrate (1:9) is mandatory for PT/aPTT.',
  },
  {
    days: 3,
    title: 'Lab Apprentice',
    reward: '3-Day Bench Seal',
    xpBonus: 100,
    examFocus: 'Builds steady recall for anticoagulants, normal reference ranges, and staining steps.',
    unlockedStudyTip:
      'High-Yield Tip: Ziehl-Neelsen stain uses 20% H₂SO₄ for M. tuberculosis, while modified ZN for M. leprae uses 5% H₂SO₄.',
  },
  {
    days: 7,
    title: 'Microscope Master',
    reward: '7-Day Microscope Crest',
    xpBonus: 200,
    examFocus: 'Completes one full weekly cycle across Hematology, Microbiology, and Clinical Biochemistry.',
    unlockedStudyTip:
      'High-Yield Tip: Westergren ESR uses 4 parts blood to 1 part 3.8% trisodium citrate and is read at exactly 1 hour in a vertical rack.',
  },
  {
    days: 14,
    title: 'Pathology Senior',
    reward: '14-Day Diagnostic Shield',
    xpBonus: 350,
    examFocus: 'Sustains negative-marking discipline across OSSSC, ESIC, and AIIMS CRE blueprints.',
    unlockedStudyTip:
      'High-Yield Tip: In Blood Banking, Direct Coombs (DAT) detects in-vivo sensitized RBCs (HDN, AIHA); Indirect Coombs (IAT) detects free serum antibodies.',
  },
  {
    days: 30,
    title: 'Lab Legend',
    reward: '30-Day Lab Legend Crown',
    xpBonus: 600,
    examFocus: 'Signals exam-day mastery across all 12 Odisha 2022 DMLT syllabus subjects.',
    unlockedStudyTip:
      'High-Yield Tip: 10% Neutral Buffered Formalin (NBF) at 10–20× tissue volume is the universal routine histopathology fixative.',
  },
  {
    days: 60,
    title: 'Chief Technologist',
    reward: '60-Day All-India Medal',
    xpBonus: 1000,
    examFocus: 'Elite daily revision streak built for top-rank central and state Laboratory Technician seats.',
    unlockedStudyTip:
      'High-Yield Tip: Autoclave validation uses Geobacillus stearothermophilus spores at 121°C, 15 psi for 15 minutes.',
  },
];

interface MotivationalQuote {
  id: string;
  text: string;
  focus: string;
  tag: string;
}

const DMLT_EXAM_QUOTES: MotivationalQuote[] = [
  {
    id: 'q1',
    text: 'Every accurate lab report begins with disciplined preparation. Master one concept today, and the merit list moves closer tomorrow.',
    focus: 'Daily Consistency',
    tag: 'OSSSC & State LT Prep',
  },
  {
    id: 'q2',
    text: 'In government laboratory exams, avoiding negative marks is just as powerful as knowing the right answer. Read every stem carefully.',
    focus: 'Negative Marking Control',
    tag: 'Exam Strategy',
  },
  {
    id: 'q3',
    text: 'A single microscope slide reveals the truth to a trained eye; 20 daily questions train your mind to spot traps in seconds.',
    focus: 'Daily 20 Habit',
    tag: 'Clinical Pathology Focus',
  },
  {
    id: 'q4',
    text: 'Your phone is not a distraction when it carries your entire 12-subject DMLT library, PYQ bank, and Wrong Answer Notebook.',
    focus: 'Mobile-First Study',
    tag: 'Smart Revision',
  },
  {
    id: 'q5',
    text: 'Do not fear your weakest subject — every mistake logged today is one question you will never miss in the AIIMS CRE or DSSSB hall.',
    focus: 'Weak-Topic Mastery',
    tag: 'Error-Driven Growth',
  },
  {
    id: 'q6',
    text: 'From Sahli’s hemoglobinometer to automated CBC analyzers, precision defines a great Laboratory Technician — bring that same precision to revision.',
    focus: 'Technical Precision',
    tag: 'Hematology & Lab Science',
  },
  {
    id: 'q7',
    text: 'Public hospitals rely on skilled DMLT professionals behind every diagnosis. Study today for the patients and career waiting ahead.',
    focus: 'Service & Purpose',
    tag: 'Government Healthcare Career',
  },
  {
    id: 'q8',
    text: 'Small daily streaks beat last-minute cramming. Ten focused minutes on your commute or break builds unbeatable long-term recall.',
    focus: 'Micro-Session Momentum',
    tag: 'Daily Streak Mindset',
  },
  {
    id: 'q9',
    text: 'Anticoagulant tubes, stain reagents, and sterilization cycles repeat every recruitment year. Lock in the fundamentals before chasing rare trivia.',
    focus: 'High-Yield Core',
    tag: 'RRB & ESIC Technician',
  },
  {
    id: 'q10',
    text: 'When a tough Microbiology or Biochemistry question slows you down, review the clinical mechanism once — understanding outlasts memorization.',
    focus: 'Concept Clarity',
    tag: 'Microbiology & Biochemistry',
  },
  {
    id: 'q11',
    text: 'Consistency turns an average attempt into a final selection letter. Protect your streak today even if you only have 8 minutes to spare.',
    focus: 'Zero-Zero Days',
    tag: 'Habit Engineering',
  },
  {
    id: 'q12',
    text: 'Every blood cross-match demands zero errors; treat each practice mock with the same calm focus you bring to the laboratory bench.',
    focus: 'Bench Discipline',
    tag: 'Blood Banking & Quality Control',
  },
];

const CLAIMED_MILESTONES_STORAGE_KEY = 'labexam_pro_claimed_milestones_v1';
const SAVED_QUOTES_STORAGE_KEY = 'labexam_pro_saved_quotes_v1';

const DAILY_GOAL_OPTIONS = [10, 20, 50] as const;

export interface DayActivitySummary {
  dateKey: string;
  weekday: string;
  fullDayLabel: string;
  dayNum: number;
  active: boolean;
  isToday: boolean;
  testsCompleted: number;
  questionsSolved: number;
}

function getLocalDateKey(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function computeBestStreakFromAttempts(attempts: TestAttemptRecord[], currentStreak: number): number {
  const uniqueDates = Array.from(
    new Set(
      attempts
        .map((a) => (a.createdAt ? getLocalDateKey(new Date(a.createdAt)) : ''))
        .filter(Boolean),
    ),
  ).sort();

  if (uniqueDates.length === 0) return currentStreak;

  let longest = 1;
  let running = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(`${uniqueDates[i - 1]}T00:00:00`);
    const curr = new Date(`${uniqueDates[i]}T00:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      running += 1;
      if (running > longest) longest = running;
    } else if (diffDays > 1) {
      running = 1;
    }
  }
  return Math.max(longest, currentStreak);
}

function readStoredArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

interface MobileStreakHeroStripProps {
  streakDays: number;
  attempts: TestAttemptRecord[];
  dailyGoal: number;
  onStartDaily20: () => void;
  onJumpToTracker: () => void;
}

/**
 * Compact above-the-fold mobile streak glance bar so smartphone learners see
 * their live streak, today's question progress, and quick study CTA immediately.
 */
export const MobileStreakHeroStrip: React.FC<MobileStreakHeroStripProps> = ({
  streakDays,
  attempts,
  dailyGoal,
  onStartDaily20,
  onJumpToTracker,
}) => {
  const todayKey = getLocalDateKey(new Date());
  const todayStats = React.useMemo(() => {
    let qs = 0;
    let tests = 0;
    for (const att of attempts) {
      if (att.createdAt && getLocalDateKey(new Date(att.createdAt)) === todayKey) {
        qs += att.totalQuestions || 0;
        tests += 1;
      }
    }
    return { qs, tests };
  }, [attempts, todayKey]);

  const highestUnlocked = [...STREAK_MILESTONES].reverse().find((m) => streakDays >= m.days);
  const nextMilestone =
    STREAK_MILESTONES.find((m) => streakDays < m.days) ||
    STREAK_MILESTONES[STREAK_MILESTONES.length - 1];
  const featuredBadge = highestUnlocked || nextMilestone;
  const featuredPct = Math.min(100, Math.round((streakDays / featuredBadge.days) * 100));
  const goalPct = Math.min(100, Math.round((todayStats.qs / dailyGoal) * 100));

  return (
    <div className="lg:hidden mb-6 rounded-2xl bg-white/10 border border-white/18 p-4 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onJumpToTracker}
          className="flex items-center gap-3 text-left min-w-0 flex-1 min-h-[48px] cursor-pointer"
        >
          <StreakMilestoneBadge
            days={featuredBadge.days}
            unlocked={Boolean(highestUnlocked)}
            claimed={Boolean(highestUnlocked)}
            progressPct={featuredPct}
            size="sm"
          />
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-white truncate flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#E5A83B] fill-[#E5A83B] shrink-0" />
              <span className="truncate">
                {streakDays > 0 ? `${streakDays}d · ${featuredBadge.title}` : `Next: ${nextMilestone.title}`}
              </span>
            </p>
            <p className="text-xs text-[#C7D9EE] font-mono tabular-nums truncate mt-0.5">
              Today {todayStats.qs}/{dailyGoal} Qs · Next: {nextMilestone.title}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onJumpToTracker}
            aria-label="Open midnight streak reminder and badges"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/12 hover:bg-white/20 text-[#7CE4EE] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={todayStats.qs >= dailyGoal ? onJumpToTracker : onStartDaily20}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#E5A83B] hover:bg-[#D4972C] text-[#0B1930] text-xs font-extrabold whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>{todayStats.qs >= dailyGoal ? 'Badges' : 'Daily 20'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Compact Today's Daily Goal Progress Bar */}
      <div className="mt-3 pt-2.5 border-t border-white/12 flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#E5A83B] to-[#6EE0B8] transition-all duration-300"
            style={{ width: `${Math.max(goalPct, todayStats.qs > 0 ? 8 : 0)}%` }}
          />
        </div>
        <span className="text-[11px] font-mono font-bold tabular-nums text-[#7CE4EE] whitespace-nowrap shrink-0">
          {goalPct}% daily goal
        </span>
      </div>
    </div>
  );
};

interface StudyStreakHubProps {
  attempts: TestAttemptRecord[];
  streakDays: number;
  isSignedIn: boolean;
  dailyGoal: number;
  onChangeDailyGoal: (goal: number) => void;
  onStartDaily20: () => void;
  onNavigateMocks: () => void;
}

export const StudyStreakHub: React.FC<StudyStreakHubProps> = ({
  attempts,
  streakDays,
  isSignedIn,
  dailyGoal,
  onChangeDailyGoal,
  onStartDaily20,
  onNavigateMocks,
}) => {
  const [claimedDays, setClaimedDays] = React.useState<number[]>(() =>
    readStoredArray<number>(CLAIMED_MILESTONES_STORAGE_KEY),
  );
  const [savedQuoteIds, setSavedQuoteIds] = React.useState<string[]>(() =>
    readStoredArray<string>(SAVED_QUOTES_STORAGE_KEY),
  );
  const [showSavedQuotesOnly, setShowSavedQuotesOnly] = React.useState(false);
  const [copiedFeedback, setCopiedFeedback] = React.useState(false);
  const [speakingQuote, setSpeakingQuote] = React.useState(false);

  const defaultQuoteIndex = React.useMemo(() => {
    const now = new Date();
    const daySeed = now.getFullYear() * 366 + now.getMonth() * 31 + now.getDate();
    return daySeed % DMLT_EXAM_QUOTES.length;
  }, []);
  const [quoteIdx, setQuoteIdx] = React.useState<number>(defaultQuoteIndex);

  const [selectedMilestoneDays, setSelectedMilestoneDays] = React.useState<number>(() => {
    const nextTarget = STREAK_MILESTONES.find((m) => streakDays < m.days);
    return nextTarget ? nextTarget.days : STREAK_MILESTONES[STREAK_MILESTONES.length - 1].days;
  });
  const [justClaimedDays, setJustClaimedDays] = React.useState<number | null>(null);
  const [celebrationBadge, setCelebrationBadge] = React.useState<StreakMilestone | null>(null);
  const [badgeShareFeedback, setBadgeShareFeedback] = React.useState(false);

  // Clean up speech synthesis if component unmounts
  React.useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSelectDailyGoal = (goal: number) => {
    onChangeDailyGoal(goal);
  };

  const handleClaimMilestone = (days: number) => {
    if (streakDays < days || claimedDays.includes(days)) return;
    const next = [...claimedDays, days];
    setClaimedDays(next);
    setJustClaimedDays(days);
    const matched = STREAK_MILESTONES.find((m) => m.days === days) || null;
    if (matched) setCelebrationBadge(matched);
    try {
      localStorage.setItem(CLAIMED_MILESTONES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
    window.setTimeout(() => {
      setJustClaimedDays((curr) => (curr === days ? null : curr));
    }, 4500);
  };

  const handleShareBadge = async (badge: StreakMilestone) => {
    const shareText = `I just unlocked the ${badge.days}-day "${badge.title}" DMLT milestone badge (+${badge.xpBonus} XP) on LABEXAM PRO!`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: `${badge.title} Unlocked`, text: shareText });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setBadgeShareFeedback(true);
        window.setTimeout(() => setBadgeShareFeedback(false), 2000);
      }
    } catch {
      // Dismissed or unavailable
    }
  };

  const handleToggleSaveQuote = (quoteId: string) => {
    setSavedQuoteIds((prev) => {
      const next = prev.includes(quoteId) ? prev.filter((id) => id !== quoteId) : [...prev, quoteId];
      try {
        localStorage.setItem(SAVED_QUOTES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  // Real 7-day breakdown from completed attempts + streakDays
  const weeklyActivity = React.useMemo(() => {
    const perDayMap = new Map<string, { tests: number; questions: number }>();
    for (const att of attempts) {
      if (!att.createdAt) continue;
      const key = getLocalDateKey(new Date(att.createdAt));
      const prev = perDayMap.get(key) || { tests: 0, questions: 0 };
      perDayMap.set(key, {
        tests: prev.tests + 1,
        questions: prev.questions + (att.totalQuestions || 0),
      });
    }

    const today = new Date();
    const todayKey = getLocalDateKey(today);
    const days: DayActivitySummary[] = [];

    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const dateKey = getLocalDateKey(d);
      const stats = perDayMap.get(dateKey) || { tests: 0, questions: 0 };
      const activeFromAttempts = stats.tests > 0;
      const activeFromStreak =
        streakDays > 0 &&
        offset < Math.min(streakDays, 7) &&
        (perDayMap.has(todayKey) || isSignedIn);

      days.push({
        dateKey,
        weekday: d.toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 2),
        fullDayLabel: d.toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }),
        dayNum: d.getDate(),
        active: activeFromAttempts || activeFromStreak,
        isToday: offset === 0,
        testsCompleted: stats.tests,
        questionsSolved: stats.questions,
      });
    }

    const todayEntry = days[days.length - 1];
    return {
      days,
      studiedToday: todayEntry.testsCompleted > 0,
      todayQuestions: todayEntry.questionsSolved,
      todayTests: todayEntry.testsCompleted,
      activeDaysThisWeek: days.filter((d) => d.active).length,
    };
  }, [attempts, streakDays, isSignedIn]);

  const [selectedDayKey, setSelectedDayKey] = React.useState<string>(
    () => weeklyActivity.days[weeklyActivity.days.length - 1]?.dateKey || '',
  );

  const selectedDay =
    weeklyActivity.days.find((d) => d.dateKey === selectedDayKey) ||
    weeklyActivity.days[weeklyActivity.days.length - 1];

  const totalQuestionsSolved = React.useMemo(
    () => attempts.reduce((sum, a) => sum + (a.totalQuestions || 0), 0),
    [attempts],
  );

  const bestStreak = React.useMemo(
    () => computeBestStreakFromAttempts(attempts, streakDays),
    [attempts, streakDays],
  );

  const unlockedMilestones = React.useMemo(
    () => STREAK_MILESTONES.filter((m) => streakDays >= m.days),
    [streakDays],
  );

  const unclaimedCount = React.useMemo(
    () => unlockedMilestones.filter((m) => !claimedDays.includes(m.days)).length,
    [unlockedMilestones, claimedDays],
  );

  const currentRankTitle =
    unlockedMilestones.length > 0
      ? unlockedMilestones[unlockedMilestones.length - 1].title
      : 'DMLT Aspirant';

  const nextMilestone = React.useMemo(
    () =>
      STREAK_MILESTONES.find((m) => streakDays < m.days) ||
      STREAK_MILESTONES[STREAK_MILESTONES.length - 1],
    [streakDays],
  );

  const activeMilestoneDetail =
    STREAK_MILESTONES.find((m) => m.days === selectedMilestoneDays) || nextMilestone;

  const claimedBonusXp = React.useMemo(
    () =>
      STREAK_MILESTONES.filter((m) => streakDays >= m.days && claimedDays.includes(m.days)).reduce(
        (sum, m) => sum + m.xpBonus,
        0,
      ),
    [streakDays, claimedDays],
  );

  const totalStudyXp = streakDays * 40 + totalQuestionsSolved * 2 + claimedBonusXp;

  const progressToNextPct = Math.min(100, Math.round((streakDays / nextMilestone.days) * 100));
  const dailyGoalPct = Math.min(100, Math.round((weeklyActivity.todayQuestions / dailyGoal) * 100));
  const dailyGoalReached = weeklyActivity.todayQuestions >= dailyGoal;

  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringStrokeOffset = ringCircumference * (1 - progressToNextPct / 100);

  // Filtered quote pool (all quotes or student's saved favorites)
  const quotePool = React.useMemo(() => {
    if (!showSavedQuotesOnly) return DMLT_EXAM_QUOTES;
    const saved = DMLT_EXAM_QUOTES.filter((q) => savedQuoteIds.includes(q.id));
    return saved.length > 0 ? saved : DMLT_EXAM_QUOTES;
  }, [showSavedQuotesOnly, savedQuoteIds]);

  const safeQuoteIdx = quoteIdx % quotePool.length;
  const activeQuote = quotePool[safeQuoteIdx];
  const isQuoteSaved = savedQuoteIds.includes(activeQuote.id);

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const handleReadQuoteAloud = () => {
    if (!speechSupported) return;
    if (speakingQuote) {
      window.speechSynthesis.cancel();
      setSpeakingQuote(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${activeQuote.text} Focus: ${activeQuote.focus}.`,
    );
    utterance.lang = 'en-IN';
    utterance.rate = 0.96;
    utterance.onend = () => setSpeakingQuote(false);
    utterance.onerror = () => setSpeakingQuote(false);
    setSpeakingQuote(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleShuffleQuote = () => {
    if (quotePool.length <= 1) return;
    let next = Math.floor(Math.random() * quotePool.length);
    if (next === safeQuoteIdx) next = (safeQuoteIdx + 1) % quotePool.length;
    setQuoteIdx(next);
  };

  const handleShareOrCopyQuote = async () => {
    const shareText = `“${activeQuote.text}” — ${activeQuote.focus} (${activeQuote.tag}) · LABEXAM PRO DMLT`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: 'Daily DMLT Exam Motivation',
          text: shareText,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setCopiedFeedback(true);
        window.setTimeout(() => setCopiedFeedback(false), 2000);
      }
    } catch {
      // User dismissed native share sheet or clipboard unavailable
    }
  };

  const isSelectedMilestoneUnlocked = streakDays >= activeMilestoneDetail.days;
  const isSelectedMilestoneClaimed = claimedDays.includes(activeMilestoneDetail.days);

  return (
    <section
      id="daily-streak-hub"
      className="bg-[#F5F1E9] border-b border-[#E5DCCB] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 md:py-12">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-sm font-bold text-[#B3740D] mb-1">
              Gamified Daily Study Streak · {currentRankTitle} · {totalStudyXp.toLocaleString()} XP
            </p>
            <h2 className="text-[24px] sm:text-[30px] font-extrabold text-[#142B49] leading-tight">
              Daily Consistency, Milestone Rewards & DMLT Motivation
            </h2>
          </div>
          <p className="text-sm font-semibold text-[#4D627A] font-mono tabular-nums">
            Best Streak: {bestStreak}d · This Week: {weeklyActivity.activeDaysThisWeek}/7 days
          </p>
        </div>

        {/* Before-Midnight Web Push / Local Notification Permission Banner */}
        <StreakReminderBanner
          streakDays={streakDays}
          studiedToday={weeklyActivity.studiedToday}
          onStartDaily20={onStartDaily20}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT 7 COLS: GAMIFIED DAILY STUDY STREAK & MILESTONE REWARDS */}
          <div className="lg:col-span-7 bg-white border border-[#E5DCCB] rounded-2xl p-5 sm:p-7 shadow-sm flex flex-col justify-between gap-6">
            {/* Top Streak Ring + Daily Goal Meter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative w-[84px] h-[84px] shrink-0 flex items-center justify-center">
                  <svg className="w-[84px] h-[84px] -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
                    <circle
                      cx="42"
                      cy="42"
                      r={ringRadius}
                      fill="none"
                      stroke="#EFE7D8"
                      strokeWidth="7"
                    />
                    <circle
                      cx="42"
                      cy="42"
                      r={ringRadius}
                      fill="none"
                      stroke={streakDays > 0 ? '#16845D' : '#E5A83B'}
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringStrokeOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Flame className="w-4 h-4 text-[#E5A83B] mb-0.5 fill-[#E5A83B]" />
                    <span className="text-xl font-extrabold font-mono tabular-nums text-[#142B49] leading-none">
                      {streakDays}d
                    </span>
                  </div>
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-mono font-bold text-[#087F8C] uppercase tracking-wide">
                    {unlockedMilestones.length}/{STREAK_MILESTONES.length} Milestones Unlocked
                    {unclaimedCount > 0 ? ` · ${unclaimedCount} ready to claim` : ''}
                  </p>
                  <h3 className="text-[20px] sm:text-[23px] font-extrabold text-[#142B49] leading-snug mt-0.5">
                    {streakDays >= 60
                      ? 'Chief Technologist Streak Active'
                      : `${Math.max(0, nextMilestone.days - streakDays)} ${
                          nextMilestone.days - streakDays === 1 ? 'day' : 'days'
                        } to unlock ${nextMilestone.title}`}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#4D627A] mt-1">
                    {dailyGoalReached
                      ? `Daily target hit (${weeklyActivity.todayQuestions}/${dailyGoal} questions today).`
                      : weeklyActivity.studiedToday
                        ? `${weeklyActivity.todayQuestions}/${dailyGoal} questions solved today — finish ${
                            dailyGoal - weeklyActivity.todayQuestions
                          } more to hit your daily target.`
                        : 'Complete a Daily 20 sprint or mock test today to protect and grow your streak.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={dailyGoalReached ? onNavigateMocks : onStartDaily20}
                className="min-h-[48px] px-5 py-2.5 bg-[#16845D] hover:bg-[#116A4A] text-white text-[15px] font-bold rounded-xl whitespace-nowrap shrink-0 flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                <Flame className="w-4 h-4" />
                <span>{dailyGoalReached ? 'Take Full Mock' : 'Keep Streak Alive'}</span>
              </button>
            </div>

            {/* Mobile-Friendly Daily Study Target Selector & Progress */}
            <div className="p-4 rounded-xl bg-[#EAF1FA] border border-[#C9DAEE] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#142B49]">
                  <Target className="w-4 h-4 text-[#4169D8]" />
                  <span>Today’s Mobile Study Goal</span>
                </div>

                <div
                  className="inline-flex items-center gap-1 p-1 bg-white border border-[#C9DAEE] rounded-lg"
                  role="group"
                  aria-label="Choose daily question target"
                >
                  {DAILY_GOAL_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectDailyGoal(opt)}
                      className={`min-h-[36px] px-2.5 rounded-md text-xs font-mono font-bold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        dailyGoal === opt
                          ? 'bg-[#142B49] text-white'
                          : 'text-[#4D627A] hover:text-[#142B49]'
                      }`}
                    >
                      {opt} Qs
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-3 rounded-full bg-white border border-[#C9DAEE] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      dailyGoalReached
                        ? 'bg-[#16845D]'
                        : 'bg-gradient-to-r from-[#4169D8] to-[#087F8C]'
                    }`}
                    style={{ width: `${Math.max(dailyGoalPct, weeklyActivity.todayQuestions > 0 ? 6 : 0)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-mono font-bold tabular-nums text-[#2E4B6E]">
                  <span>
                    {weeklyActivity.todayQuestions} / {dailyGoal} questions today
                  </span>
                  <span className={dailyGoalReached ? 'text-[#16845D]' : 'text-[#4169D8]'}>
                    {dailyGoalReached ? 'Goal Complete' : `${dailyGoalPct}%`}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive 7-Day Activity Strip (Tap any day on mobile to inspect) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#4D627A]">
                <span>Last 7 Days · Tap any day to inspect activity</span>
                <span className="font-mono tabular-nums text-[#142B49] font-bold">
                  {selectedDay.fullDayLabel}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
                {weeklyActivity.days.map((day) => {
                  const isDaySelected = selectedDay.dateKey === day.dateKey;
                  return (
                    <button
                      key={day.dateKey}
                      type="button"
                      onClick={() => setSelectedDayKey(day.dateKey)}
                      aria-pressed={isDaySelected}
                      className={`min-h-[72px] py-2 px-1 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        isDaySelected
                          ? 'bg-[#142B49] border-[#142B49] text-white shadow-sm'
                          : day.active
                            ? 'bg-[#E6F4ED] border-[#16845D]/60 text-[#142B49] hover:border-[#16845D]'
                            : day.isToday
                              ? 'bg-[#FAF2E1] border-[#E5A83B] text-[#142B49]'
                              : 'bg-[#F2F5F9] border-[#DDE6F0] text-[#4D627A] hover:border-[#B5C6DA]'
                      }`}
                    >
                      <span className="text-xs font-bold">{day.weekday}</span>
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold tabular-nums ${
                          day.active
                            ? 'bg-[#16845D] text-white'
                            : isDaySelected
                              ? 'bg-[#E5A83B] text-[#0B1930]'
                              : day.isToday
                                ? 'bg-[#E5A83B] text-[#0B1930]'
                                : 'bg-white border border-[#D5E1EE] text-[#4D627A]'
                        }`}
                      >
                        {day.active ? <Check className="w-4 h-4" /> : day.dayNum}
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          isDaySelected ? 'text-[#7CE4EE]' : ''
                        }`}
                      >
                        {day.isToday ? 'Today' : day.active ? 'Done' : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Day Micro-Summary */}
              <div className="px-3.5 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE6F0] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#172B40]">
                <span className="font-bold text-[#142B49]">{selectedDay.fullDayLabel}</span>
                <span className="font-mono tabular-nums text-[#4D627A]">
                  {selectedDay.testsCompleted > 0
                    ? `${selectedDay.testsCompleted} test${selectedDay.testsCompleted > 1 ? 's' : ''} · ${selectedDay.questionsSolved} questions solved`
                    : selectedDay.active
                      ? 'Active study streak day logged'
                      : selectedDay.isToday
                        ? 'No tests submitted yet today'
                        : 'Rest day — no attempts recorded'}
                </span>
              </div>
            </div>

            {/* Interactive Visual Milestone Badge Vault */}
            <div className="pt-4 border-t border-[#EFE7D8] space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-[#142B49] flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#E5A83B]" />
                  <span>Visual Milestone Badges</span>
                </p>
                <span className="text-xs sm:text-sm font-mono tabular-nums text-[#16845D] font-bold">
                  {unlockedMilestones.length}/{STREAK_MILESTONES.length} unlocked · {progressToNextPct}% to {nextMilestone.title}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {STREAK_MILESTONES.map((ms) => {
                  const unlocked = streakDays >= ms.days;
                  const claimed = claimedDays.includes(ms.days);
                  const isSelected = activeMilestoneDetail.days === ms.days;
                  const badgePct = Math.min(100, Math.round((streakDays / ms.days) * 100));
                  return (
                    <button
                      key={ms.days}
                      type="button"
                      onClick={() => setSelectedMilestoneDays(ms.days)}
                      className={`min-h-[118px] p-3 rounded-xl border text-center flex flex-col items-center justify-between gap-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#142B49] text-white border-[#142B49] shadow-md'
                          : unlocked
                            ? 'bg-[#E6F4ED] border-[#16845D]/60 text-[#142B49] hover:border-[#16845D]'
                            : 'bg-[#FAF8F4] border-[#E5DCCB] text-[#1E334D] hover:border-[#C9B99B]'
                      }`}
                    >
                      <StreakMilestoneBadge
                        days={ms.days}
                        unlocked={unlocked}
                        claimed={claimed}
                        progressPct={badgePct}
                        size="sm"
                      />

                      <div className="w-full min-w-0">
                        <p className="text-xs font-extrabold leading-tight truncate">{ms.title}</p>
                        <p
                          className={`text-[11px] font-mono font-bold tabular-nums mt-0.5 ${
                            isSelected
                              ? 'text-[#F4CA74]'
                              : unlocked
                                ? claimed
                                  ? 'text-[#16845D]'
                                  : 'text-[#B3740D]'
                                : 'text-[#4D627A]'
                          }`}
                        >
                          {unlocked
                            ? claimed
                              ? `Day ${ms.days} · Claimed`
                              : `Day ${ms.days} · Claim +${ms.xpBonus}XP`
                            : `Day ${ms.days} · ${badgePct}%`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Newly Claimed Badge Celebration Strip */}
              {justClaimedDays === activeMilestoneDetail.days && (
                <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#16845D] to-[#087F8C] text-white flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-sm font-bold">
                    <Sparkles className="w-4 h-4 text-[#FCE39D] shrink-0" />
                    <span>
                      {activeMilestoneDetail.title} badge unlocked! +{activeMilestoneDetail.xpBonus} XP added to your profile.
                    </span>
                  </div>
                </div>
              )}

              {/* Active Milestone Badge Inspection & Claim Card */}
              <div className="p-4 rounded-xl bg-[#F5F1E9] border border-[#E5DCCB] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <StreakMilestoneBadge
                      days={activeMilestoneDetail.days}
                      unlocked={isSelectedMilestoneUnlocked}
                      claimed={isSelectedMilestoneClaimed}
                      progressPct={Math.min(
                        100,
                        Math.round((streakDays / activeMilestoneDetail.days) * 100),
                      )}
                      size="lg"
                    />
                    <div className="text-sm min-w-0">
                      <p className="font-extrabold text-[#142B49] text-[15px]">
                        {activeMilestoneDetail.title}{' '}
                        <span className="font-mono font-bold text-[#087F8C]">
                          · Day {activeMilestoneDetail.days} (+{activeMilestoneDetail.xpBonus} XP)
                        </span>
                      </p>
                      <p className="text-[#4D627A] mt-0.5 leading-snug">
                        {activeMilestoneDetail.examFocus}
                      </p>
                    </div>
                  </div>

                  {isSelectedMilestoneUnlocked ? (
                    isSelectedMilestoneClaimed ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#16845D] whitespace-nowrap shrink-0">
                        <Award className="w-4 h-4" />
                        <span>Badge Claimed</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleClaimMilestone(activeMilestoneDetail.days)}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#E5A83B] hover:bg-[#D4972C] text-[#0B1930] text-sm font-extrabold whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Gift className="w-4 h-4" />
                        <span>Claim Badge</span>
                      </button>
                    )
                  ) : (
                    <span className="text-xs sm:text-sm font-mono font-bold tabular-nums text-[#8A5D12] whitespace-nowrap shrink-0">
                      {activeMilestoneDetail.days - streakDays}d left to unlock
                    </span>
                  )}
                </div>

                {/* High-Yield DMLT Bench Tip unlocked when milestone badge is earned */}
                {isSelectedMilestoneUnlocked && (
                  <div className="p-3.5 rounded-xl bg-[#E6F4ED] border border-[#16845D]/35 text-sm text-[#142B49] flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-[#16845D] shrink-0 mt-0.5" />
                    <p className="leading-relaxed font-medium">
                      {activeMilestoneDetail.unlockedStudyTip}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLS: MOTIVATIONAL DMLT EXAM QUOTES (MOBILE-OPTIMIZED) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#0B1930] via-[#142B49] to-[#0B5A68] text-white rounded-2xl p-5 sm:p-7 flex flex-col justify-between shadow-md">
            <div>
              {/* Top Quote Controls: All vs Saved Favorites */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/15 mb-5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#7CE4EE]">
                  <Quote className="w-4 h-4" />
                  <span>Daily DMLT Exam Motivation</span>
                </div>

                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/10 border border-white/15">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSavedQuotesOnly(false);
                      setQuoteIdx(0);
                    }}
                    className={`min-h-[34px] px-2.5 rounded-md text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      !showSavedQuotesOnly ? 'bg-white text-[#142B49]' : 'text-[#CBDDF4] hover:text-white'
                    }`}
                  >
                    All ({DMLT_EXAM_QUOTES.length})
                  </button>
                  <button
                    type="button"
                    disabled={savedQuoteIds.length === 0}
                    onClick={() => {
                      setShowSavedQuotesOnly(true);
                      setQuoteIdx(0);
                    }}
                    className={`min-h-[34px] px-2.5 rounded-md text-xs font-bold whitespace-nowrap transition-colors disabled:opacity-45 cursor-pointer ${
                      showSavedQuotesOnly ? 'bg-[#E5A83B] text-[#0B1930]' : 'text-[#CBDDF4] hover:text-white'
                    }`}
                  >
                    Saved ({savedQuoteIds.length})
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#9EC4E4] mb-3">
                <span>
                  {activeQuote.focus} · {activeQuote.tag}
                </span>
                <span>
                  {safeQuoteIdx + 1}/{quotePool.length}
                </span>
              </div>

              <blockquote className="text-[19px] sm:text-[22px] font-semibold text-white leading-[1.6] mb-6 min-h-[126px]">
                “{activeQuote.text}”
              </blockquote>

              {/* Mobile-Friendly Utility Row: Listen, Save, Shuffle, Share */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {speechSupported && (
                  <button
                    type="button"
                    onClick={handleReadQuoteAloud}
                    className={`min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors whitespace-nowrap cursor-pointer ${
                      speakingQuote
                        ? 'bg-[#087F8C] border-[#7CE4EE] text-white'
                        : 'bg-white/10 hover:bg-white/18 border-white/15 text-white'
                    }`}
                  >
                    {speakingQuote ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    <span>{speakingQuote ? 'Stop' : 'Listen'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleToggleSaveQuote(activeQuote.id)}
                  className={`min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors whitespace-nowrap cursor-pointer ${
                    isQuoteSaved
                      ? 'bg-[#E5A83B]/20 border-[#E5A83B] text-[#F4CA74]'
                      : 'bg-white/10 hover:bg-white/18 border-white/15 text-white'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isQuoteSaved ? 'fill-current' : ''}`} />
                  <span>{isQuoteSaved ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShuffleQuote}
                  className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>Inspire</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareOrCopyQuote}
                  className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedFeedback ? (
                    <>
                      <Check className="w-4 h-4 text-[#6EE0B8]" />
                      <span>Copied</span>
                    </>
                  ) : typeof navigator !== 'undefined' && 'share' in navigator ? (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>Share</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Bottom Thumb-Zone Navigation & Daily 20 Action */}
            <div className="pt-5 mt-6 border-t border-white/15 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setQuoteIdx((prev) => (prev - 1 + quotePool.length) % quotePool.length)
                  }
                  className="min-h-[46px] min-w-[46px] rounded-xl bg-white/12 hover:bg-white/22 text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Previous motivational quote"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setQuoteIdx((prev) => (prev + 1) % quotePool.length)}
                  className="min-h-[46px] min-w-[46px] rounded-xl bg-white/12 hover:bg-white/22 text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Next motivational quote"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={onStartDaily20}
                className="flex-1 sm:flex-none min-h-[48px] px-5 py-2.5 bg-[#E5A83B] hover:bg-[#D4972C] text-[#0B1930] text-[15px] font-extrabold rounded-xl flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <span>Practice Today’s 20</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Celebratory Badge Unlock Modal */}
      {celebrationBadge && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1930]/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="badge-unlock-title"
        >
          <div className="bg-white max-w-md w-full rounded-3xl border border-[#D4E2F1] shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-br from-[#0B1930] via-[#142B49] to-[#087F8C] p-6 text-center text-white relative">
              <button
                type="button"
                onClick={() => setCelebrationBadge(null)}
                aria-label="Close badge celebration"
                className="absolute top-3.5 right-3.5 min-h-[40px] min-w-[40px] rounded-xl bg-white/12 hover:bg-white/22 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <p className="text-xs font-mono font-bold text-[#F4CA74] tracking-wide mb-3">
                MILESTONE BADGE UNLOCKED · DAY {celebrationBadge.days}
              </p>
              <div className="flex justify-center mb-3">
                <StreakMilestoneBadge
                  days={celebrationBadge.days}
                  unlocked={true}
                  claimed={true}
                  progressPct={100}
                  size="lg"
                />
              </div>
              <h3 id="badge-unlock-title" className="text-2xl font-extrabold text-white">
                {celebrationBadge.title}
              </h3>
              <p className="text-sm font-mono font-bold text-[#7CE4EE] mt-1">
                {celebrationBadge.reward} · +{celebrationBadge.xpBonus} XP Earned
              </p>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-[#4D627A] leading-relaxed">{celebrationBadge.examFocus}</p>
              <div className="p-3.5 rounded-xl bg-[#E6F4ED] border border-[#16845D]/35 text-sm text-[#142B49] flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#16845D] shrink-0 mt-0.5" />
                <p className="leading-relaxed font-medium">{celebrationBadge.unlockedStudyTip}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleShareBadge(celebrationBadge)}
                  className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#142B49] hover:bg-[#0B1930] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {badgeShareFeedback ? (
                    <>
                      <Check className="w-4 h-4 text-[#6EE0B8]" />
                      <span>Copied Achievement</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>Share Badge</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setCelebrationBadge(null)}
                  className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#087F8C] hover:bg-[#066570] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Keep Studying
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
