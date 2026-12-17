import React from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AdminPortalView } from './components/AdminPortalView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExamInterface } from './components/ExamInterface';
import { GovtJobsView } from './components/GovtJobsView';
import { HomeDashboard } from './components/HomeDashboard';
import { MockTestsView } from './components/MockTestsView';
import { Navbar } from './components/Navbar';
import { PracticeCenterView } from './components/PracticeCenterView';
import { PyqBankView } from './components/PyqBankView';
import { ResultsAnalyticsView } from './components/ResultsAnalyticsView';
import { RevisionHubView } from './components/RevisionHubView';
import {
  assembleBlueprintMock,
  balanceAndShuffleOptions,
  buildDailyWeakTopicTest,
  buildPracticeSession,
  BUILTIN_QUESTIONS,
  evaluateTestSession,
} from './data/questionBank';
import { auth, logOutUser, signInWithGoogle } from './lib/firebase';
import {
  checkIsAdminUser,
  loadApprovedManagedQuestions,
  loadUserAttempts,
  loadUserBookmarks,
  loadUserMistakes,
  recordMistakeItem,
  removeBookmark,
  saveTestAttempt,
  submitQuestionFlag,
  syncUserProfile,
  toggleMistakeMastered,
  updateSeenQuestionIds,
  upsertBookmark,
} from './services/firestoreService';
import type {
  ActiveTestSession,
  AppView,
  BookmarkRecord,
  DifficultyLevel,
  ExaminationBlueprint,
  MistakeNotebookItem,
  QuestionItem,
  TestAttemptRecord,
} from './types/exam';

const ACTIVE_SESSION_STORAGE_KEY = 'labexam_pro_active_session_v1';
const GUEST_DATA_STORAGE_KEY = 'labexam_pro_guest_state_v1';

interface GuestState {
  attempts: TestAttemptRecord[];
  bookmarks: BookmarkRecord[];
  mistakes: MistakeNotebookItem[];
  seenQuestionIds: string[];
  streakDays: number;
  lastActiveDate: string;
}

function readGuestState(): GuestState {
  try {
    const raw = localStorage.getItem(GUEST_DATA_STORAGE_KEY);
    if (!raw) {
      return {
        attempts: [],
        bookmarks: [],
        mistakes: [],
        seenQuestionIds: [],
        streakDays: 0,
        lastActiveDate: '',
      };
    }
    const parsed = JSON.parse(raw) as Partial<GuestState>;
    const attempts = Array.isArray(parsed.attempts) ? parsed.attempts : [];
    const streakDays =
      typeof parsed.streakDays === 'number'
        ? parsed.streakDays
        : attempts.length > 0
          ? 1
          : 0;
    return {
      attempts,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      seenQuestionIds: Array.isArray(parsed.seenQuestionIds) ? parsed.seenQuestionIds : [],
      streakDays,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : '',
    };
  } catch {
    return {
      attempts: [],
      bookmarks: [],
      mistakes: [],
      seenQuestionIds: [],
      streakDays: 0,
      lastActiveDate: '',
    };
  }
}

function writeGuestState(state: GuestState) {
  try {
    localStorage.setItem(GUEST_DATA_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function readPersistedSession(): ActiveTestSession | null {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveTestSession;
    if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function AppContent() {
  const [view, setView] = React.useState<AppView>('home');
  const [user, setUser] = React.useState<User | null>(null);
  const [authReady, setAuthReady] = React.useState(false);
  const [authLoading, setAuthLoading] = React.useState(false);
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [bannerError, setBannerError] = React.useState<string | null>(null);

  const [managedQuestions, setManagedQuestions] = React.useState<QuestionItem[]>([]);
  const [attempts, setAttempts] = React.useState<TestAttemptRecord[]>([]);
  const [bookmarks, setBookmarks] = React.useState<BookmarkRecord[]>([]);
  const [mistakes, setMistakes] = React.useState<MistakeNotebookItem[]>([]);
  const [seenQuestionIds, setSeenQuestionIds] = React.useState<string[]>([]);
  const [streakDays, setStreakDays] = React.useState<number>(1);

  const [activeSession, setActiveSession] = React.useState<ActiveTestSession | null>(() =>
    readPersistedSession(),
  );
  const [viewingResult, setViewingResult] = React.useState<{
    attempt: TestAttemptRecord;
    questions: QuestionItem[];
    displayAnswers?: Record<string, number>;
  } | null>(null);
  const [practiceSubjectPreselect, setPracticeSubjectPreselect] = React.useState<string | undefined>(
    undefined,
  );

  // Merge built-in Odisha 2022 DMLT bank + Admin Firestore questions cleanly (deduplicated by ID)
  const allQuestions = React.useMemo(() => {
    const map = new Map<string, QuestionItem>();
    for (const q of BUILTIN_QUESTIONS) map.set(q.id, q);
    for (const q of managedQuestions) map.set(q.id, q);
    return Array.from(map.values());
  }, [managedQuestions]);

  const seenSet = React.useMemo(() => new Set(seenQuestionIds), [seenQuestionIds]);
  const bookmarkedIdSet = React.useMemo(
    () => new Set(bookmarks.map((b) => b.questionId)),
    [bookmarks],
  );

  const refreshManagedQuestions = React.useCallback(async () => {
    try {
      const qs = await loadApprovedManagedQuestions();
      setManagedQuestions(qs);
    } catch {
      // Non-fatal: built-in verified DMLT bank remains fully available
    }
  }, []);

  // Persist active exam session to localStorage so mobile refresh never loses answers
  React.useEffect(() => {
    try {
      if (activeSession) {
        localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(activeSession));
      } else {
        localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage error
    }
  }, [activeSession]);

  // Listen to Firebase Auth state & hydrate user data
  React.useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (firebaseUser) {
        try {
          const [profile, userAttempts, userBookmarks, userMistakes, adminFlag] = await Promise.all([
            syncUserProfile(
              firebaseUser.uid,
              firebaseUser.displayName || 'DMLT Aspirant',
              firebaseUser.email || '',
            ),
            loadUserAttempts(firebaseUser.uid),
            loadUserBookmarks(firebaseUser.uid),
            loadUserMistakes(firebaseUser.uid),
            checkIsAdminUser(firebaseUser.uid, firebaseUser.email, firebaseUser.emailVerified),
          ]);
          setStreakDays(profile.streakDays);
          setSeenQuestionIds(profile.seenQuestionIds);
          setAttempts(userAttempts);
          setBookmarks(userBookmarks);
          setMistakes(userMistakes);
          setIsAdmin(adminFlag);
        } catch (err) {
          console.error('Error loading cloud profile:', err);
          setBannerError('Could not load saved cloud history right now. Local practice remains active.');
        }
      } else {
        setIsAdmin(false);
        const guest = readGuestState();
        setAttempts(guest.attempts);
        setBookmarks(guest.bookmarks);
        setMistakes(guest.mistakes);
        setSeenQuestionIds(guest.seenQuestionIds);

        const today = new Date().toISOString().slice(0, 10);
        if (guest.lastActiveDate) {
          const diffDays = Math.round(
            (new Date(today).getTime() - new Date(guest.lastActiveDate).getTime()) /
              (1000 * 60 * 60 * 24),
          );
          setStreakDays(diffDays <= 1 ? guest.streakDays : 0);
        } else {
          setStreakDays(guest.streakDays);
        }
      }
    });

    return unsub;
  }, []);

  // Load approved admin questions once auth state initializes
  React.useEffect(() => {
    if (!authReady) return;
    refreshManagedQuestions();
  }, [authReady, refreshManagedQuestions]);

  // Keep guest state persisted locally when signed out
  const persistGuest = (next: Partial<GuestState>) => {
    if (user) return;
    const current = readGuestState();
    writeGuestState({
      attempts: next.attempts ?? current.attempts,
      bookmarks: next.bookmarks ?? current.bookmarks,
      mistakes: next.mistakes ?? current.mistakes,
      seenQuestionIds: next.seenQuestionIds ?? current.seenQuestionIds,
      streakDays: next.streakDays ?? current.streakDays,
      lastActiveDate: next.lastActiveDate ?? current.lastActiveDate,
    });
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    setBannerError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        setBannerError('Google sign-in could not complete. Please allow popups and try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await logOutUser();
    if (view === 'admin') setView('home');
  };

  const launchSession = (session: ActiveTestSession) => {
    setActiveSession(session);
    setView('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartBlueprintMock = (bp: ExaminationBlueprint, size?: number) => {
    const session = assembleBlueprintMock(bp, allQuestions, seenSet, size);
    launchSession(session);
  };

  const handleStartDaily20 = () => {
    const subjTotals: Record<string, { correct: number; total: number }> = {};
    for (const att of attempts) {
      for (const [sid, s] of Object.entries(att.subjectStats || {})) {
        if (!subjTotals[sid]) subjTotals[sid] = { correct: 0, total: 0 };
        subjTotals[sid].correct += s.correct;
        subjTotals[sid].total += s.total;
      }
    }
    const weakSubjectIds = Object.entries(subjTotals)
      .filter(([, v]) => v.total > 0 && v.correct / v.total < 0.7)
      .sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total)
      .slice(0, 3)
      .map(([sid]) => sid);

    const session = buildDailyWeakTopicTest(allQuestions, weakSubjectIds, seenSet, 20);
    launchSession(session);
  };

  const handleStartSubjectQuickPractice = (subjectId: string) => {
    setPracticeSubjectPreselect(subjectId);
    setView('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartCustomPractice = (config: {
    subjectId: string;
    topic: string;
    difficulty: DifficultyLevel | 'All';
    sourceFilter: 'all' | 'pyq' | 'practice' | 'practical' | 'image';
    count: number;
    durationMinutes: number;
    negativeMarking: number;
    title: string;
  }) => {
    const session = buildPracticeSession(
      allQuestions,
      {
        ...config,
        mode: config.topic !== 'all' ? 'topic_practice' : 'subject_practice',
      },
      seenSet,
    );
    if (session) launchSession(session);
  };

  const handleStartTargetedQuiz = (
    questions: QuestionItem[],
    title: string,
    mode: 'pyq_test' | 'wrong_retry' | 'bookmark_retry',
  ) => {
    if (questions.length === 0) return;
    const balancedQuestions = balanceAndShuffleOptions(questions);
    const durationMinutes = Math.max(5, balancedQuestions.length);
    launchSession({
      sessionId: `${mode}_${Date.now()}`,
      examId: mode,
      title,
      subtitle: `${balancedQuestions.length} questions · ${durationMinutes} mins`,
      mode,
      questions: balancedQuestions,
      durationMinutes,
      marksPerQuestion: 1,
      negativeMarking: mode === 'pyq_test' ? 0.25 : 0,
      startedAtMs: Date.now(),
      remainingSec: durationMinutes * 60,
      currentIndex: 0,
      answers: {},
      markedForReview: [],
      visitedIds: [balancedQuestions[0].id],
      instructionsConfirmed: false,
    });
  };

  const handleSubmitExam = React.useCallback(
    async (finalSession: ActiveTestSession) => {
      const attempt = evaluateTestSession(finalSession, user?.uid);
      setActiveSession(null);
      setViewingResult({
        attempt,
        questions: finalSession.questions,
        displayAnswers: finalSession.answers,
      });
      setView('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      const nextAttempts = [attempt, ...attempts];
      setAttempts(nextAttempts);

      const newSeen = Array.from(
        new Set([...seenQuestionIds, ...finalSession.questions.map((q) => q.id)]),
      ).slice(-500);
      setSeenQuestionIds(newSeen);

      // Auto-record wrong answers into Wrong Answer Notebook using CANONICAL option indices
      const existingMistakeMap = new Map(mistakes.map((m) => [m.questionId, m]));
      const wrongQs: { q: QuestionItem; canonicalSelected: number; prevCount: number }[] = [];
      for (const q of finalSession.questions) {
        const sel = finalSession.answers[q.id];
        if (sel !== undefined && sel !== q.correctIndex) {
          const canonicalSelected =
            q.originalOptionOrder && q.originalOptionOrder[sel] !== undefined
              ? q.originalOptionOrder[sel]
              : sel;
          const prev = existingMistakeMap.get(q.id);
          const prevCount = prev ? prev.wrongCount : 0;
          existingMistakeMap.set(q.id, {
            questionId: q.id,
            subjectId: q.subjectId,
            topic: q.topic,
            wrongCount: prevCount + 1,
            lastSelectedIndex: canonicalSelected,
            mastered: false,
            updatedAt: new Date().toISOString(),
          });
          wrongQs.push({ q, canonicalSelected, prevCount });
        }
      }
      const nextMistakes = Array.from(existingMistakeMap.values());
      setMistakes(nextMistakes);

      if (user) {
        try {
          await saveTestAttempt(user.uid, attempt);
          await updateSeenQuestionIds(user.uid, newSeen);
          await Promise.all(
            wrongQs
              .slice(0, 25)
              .map(({ q, canonicalSelected, prevCount }) =>
                recordMistakeItem(user.uid, q, canonicalSelected, prevCount),
              ),
          );
        } catch (err) {
          console.error('Error persisting exam attempt:', err);
          setBannerError('Result calculated, but cloud sync hit a temporary issue.');
        }
      } else {
        const today = new Date().toISOString().slice(0, 10);
        const guest = readGuestState();
        let nextStreak = guest.streakDays || 0;
        if (guest.lastActiveDate !== today) {
          if (guest.lastActiveDate) {
            const diffDays = Math.round(
              (new Date(today).getTime() - new Date(guest.lastActiveDate).getTime()) /
                (1000 * 60 * 60 * 24),
            );
            nextStreak = diffDays === 1 ? nextStreak + 1 : 1;
          } else {
            nextStreak = 1;
          }
        } else if (nextStreak === 0) {
          nextStreak = 1;
        }
        setStreakDays(nextStreak);
        persistGuest({
          attempts: nextAttempts,
          mistakes: nextMistakes,
          seenQuestionIds: newSeen,
          streakDays: nextStreak,
          lastActiveDate: today,
        });
      }
    },
    [user, attempts, mistakes, seenQuestionIds],
  );

  const handleToggleBookmark = async (q: QuestionItem) => {
    const exists = bookmarks.find((b) => b.questionId === q.id);
    if (exists) {
      const next = bookmarks.filter((b) => b.questionId !== q.id);
      setBookmarks(next);
      if (user) {
        try {
          await removeBookmark(user.uid, q.id);
        } catch (err) {
          console.error('Failed to remove bookmark:', err);
        }
      } else {
        persistGuest({ bookmarks: next });
      }
    } else {
      const now = new Date().toISOString();
      const rec: BookmarkRecord = {
        questionId: q.id,
        subjectId: q.subjectId,
        topic: q.topic,
        note: '',
        createdAt: now,
        updatedAt: now,
      };
      const next = [rec, ...bookmarks];
      setBookmarks(next);
      if (user) {
        try {
          await upsertBookmark(user.uid, q, '', false);
        } catch (err) {
          console.error('Failed to save bookmark:', err);
        }
      } else {
        persistGuest({ bookmarks: next });
      }
    }
  };

  const handleUpdateBookmarkNote = async (q: QuestionItem, note: string) => {
    const now = new Date().toISOString();
    const next = bookmarks.map((b) =>
      b.questionId === q.id ? { ...b, note, updatedAt: now } : b,
    );
    setBookmarks(next);
    if (user) {
      try {
        await upsertBookmark(user.uid, q, note, true);
      } catch (err) {
        console.error('Failed to update bookmark note:', err);
      }
    } else {
      persistGuest({ bookmarks: next });
    }
  };

  const handleToggleMistakeMastered = async (questionId: string, mastered: boolean) => {
    const next = mistakes.map((m) =>
      m.questionId === questionId ? { ...m, mastered, updatedAt: new Date().toISOString() } : m,
    );
    setMistakes(next);
    if (user) {
      try {
        await toggleMistakeMastered(user.uid, questionId, mastered);
      } catch (err) {
        console.error('Failed to update mistake status:', err);
      }
    } else {
      persistGuest({ mistakes: next });
    }
  };

  const handleOpenAttemptResult = (attempt: TestAttemptRecord) => {
    const qMap = new Map(allQuestions.map((q) => [q.id, q]));
    const resolved = attempt.questionIds
      .map((id) => qMap.get(id))
      .filter((q): q is QuestionItem => Boolean(q));
    setViewingResult({ attempt, questions: resolved, displayAnswers: attempt.answers });
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFlagQuestion = async (questionId: string, reason: string) => {
    if (!user) {
      setBannerError('Please sign in with Google to submit a question review flag.');
      return;
    }
    await submitQuestionFlag(user.uid, questionId, reason);
  };

  const handleNavigate = (target: AppView) => {
    setView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Distraction-free full-screen CBT view when actively taking an exam
  if (view === 'exam' && activeSession) {
    return (
      <ExamInterface
        session={activeSession}
        onUpdateSession={(updater) =>
          setActiveSession((prev) => (prev ? updater(prev) : null))
        }
        onSubmitSession={handleSubmitExam}
        onExitSession={() => {
          setActiveSession(null);
          setView('home');
        }}
        bookmarkedIds={bookmarkedIdSet}
        onToggleBookmark={handleToggleBookmark}
      />
    );
  }

  // Distinct visual background identity per major section (never plain all-white)
  const viewCanvasClass: Record<AppView, string> = {
    home: 'bg-[#F2F5F9]',
    mocks: 'bg-[#EAF1FA]',
    pyqs: 'bg-[#EAF1FA]',
    practice: 'bg-[#F2F5F9]',
    revision: 'bg-[#E6F4ED]',
    jobs: 'bg-[#F5F1E9]',
    results: 'bg-[#F2F5F9]',
    admin: 'bg-[#F2F5F9]',
    exam: 'bg-[#F2F5F9]',
  };

  return (
    <div className={`min-h-screen flex flex-col ${viewCanvasClass[view]} text-[#142B49] overflow-x-hidden transition-colors duration-200`}>
      <Navbar
        activeView={view}
        onNavigate={handleNavigate}
        user={user}
        isAdmin={isAdmin}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        authLoading={authLoading}
        mistakeCount={mistakes.filter((m) => !m.mastered).length}
      />

      {/* Resume Interrupted Test Banner (Protects against accidental mobile refresh) */}
      {activeSession && (
        <div className="bg-gradient-to-r from-[#0B1930] via-[#142B49] to-[#1E3B6E] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 text-[15px]">
            <span>
              Unfinished exam saved: <strong className="text-[#E5A83B]">{activeSession.title}</strong> ({Object.keys(activeSession.answers).length}/{activeSession.questions.length} answered)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setView('exam')}
                className="min-h-[38px] px-4 py-1.5 bg-[#087F8C] hover:bg-[#066570] text-white text-sm font-bold rounded-xl cursor-pointer transition-colors"
              >
                Resume Exam
              </button>
              <button
                type="button"
                onClick={() => setActiveSession(null)}
                className="min-h-[38px] px-3.5 py-1.5 bg-white/12 hover:bg-white/20 text-white text-sm font-semibold rounded-xl cursor-pointer transition-colors"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}

      {bannerError && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-4 rounded-xl bg-[#FAF2E1] border border-[#E5A83B]/60 text-[15px] text-[#142B49] flex items-center justify-between gap-3 shadow-sm">
            <span>{bannerError}</span>
            <button
              type="button"
              onClick={() => setBannerError(null)}
              className="text-sm font-bold text-[#142B49] underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main key={view} className="flex-1 page-enter">
        {view === 'home' && (
          <HomeDashboard
            allQuestions={allQuestions}
            attempts={attempts}
            mistakes={mistakes}
            bookmarks={bookmarks}
            streakDays={streakDays}
            isSignedIn={Boolean(user)}
            userName={user?.displayName || undefined}
            onNavigate={handleNavigate}
            onStartBlueprintMock={handleStartBlueprintMock}
            onStartDaily20={handleStartDaily20}
            onStartSubjectQuickPractice={handleStartSubjectQuickPractice}
            onOpenAttemptResult={handleOpenAttemptResult}
            onSignIn={handleSignIn}
          />
        )}

        {view === 'mocks' && (
          <MockTestsView
            allQuestions={allQuestions}
            seenQuestionIds={seenSet}
            onLaunchMock={handleStartBlueprintMock}
          />
        )}

        {view === 'pyqs' && (
          <PyqBankView
            allQuestions={allQuestions}
            bookmarkedIds={bookmarkedIdSet}
            onToggleBookmark={handleToggleBookmark}
            onStartPyqTest={(qs, title) => handleStartTargetedQuiz(qs, title, 'pyq_test')}
          />
        )}

        {view === 'practice' && (
          <PracticeCenterView
            allQuestions={allQuestions}
            seenQuestionIds={seenSet}
            attempts={attempts}
            initialSubjectId={practiceSubjectPreselect}
            onStartCustomPractice={handleStartCustomPractice}
          />
        )}

        {view === 'revision' && (
          <RevisionHubView
            allQuestions={allQuestions}
            mistakes={mistakes}
            bookmarks={bookmarks}
            attempts={attempts}
            onToggleMistakeMastered={handleToggleMistakeMastered}
            onUpdateBookmarkNote={handleUpdateBookmarkNote}
            onRemoveBookmark={(qId) => {
              const found = allQuestions.find((q) => q.id === qId);
              if (found) handleToggleBookmark(found);
            }}
            onStartRevisionQuiz={(qs, title, mode) => handleStartTargetedQuiz(qs, title, mode)}
            onOpenAttempt={handleOpenAttemptResult}
          />
        )}

        {view === 'jobs' && <GovtJobsView />}

        {view === 'results' && viewingResult && (
          <ResultsAnalyticsView
            attempt={viewingResult.attempt}
            allAttempts={attempts}
            allQuestions={allQuestions}
            questions={viewingResult.questions}
            displayAnswers={viewingResult.displayAnswers}
            bookmarkedIds={bookmarkedIdSet}
            onToggleBookmark={handleToggleBookmark}
            onRetryIncorrect={(wrongQs) =>
              handleStartTargetedQuiz(wrongQs, 'Retry Incorrect Questions', 'wrong_retry')
            }
            onPracticeSubject={handleStartSubjectQuickPractice}
            onStartAnotherMock={() => handleNavigate('mocks')}
            onFlagQuestion={handleFlagQuestion}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {view === 'admin' && user && isAdmin && (
          <AdminPortalView
            uid={user.uid}
            allQuestions={allQuestions}
            onRefreshManagedQuestions={refreshManagedQuestions}
          />
        )}
      </main>

      {/* Rich Deep-Navy Institutional Footer */}
      <footer className="hidden md:block bg-gradient-to-r from-[#0B1930] via-[#142B49] to-[#112644] text-white/80 border-t border-white/10 mt-auto">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-9 flex flex-wrap items-center justify-between gap-6 text-[15px]">
          <div>
            <p className="font-extrabold text-white text-lg tracking-tight">
              LABEXAM <span className="text-[#4CC9D6]">PRO</span>
            </p>
            <p className="text-white/70 mt-1 text-sm">
              Free DMLT Government Exam Preparation Platform · Odisha DMLT 2022 Syllabus & All-India Recruitment Boards
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 font-semibold text-white/85">
            <button type="button" onClick={() => handleNavigate('mocks')} className="hover:text-[#7CE4EE] transition-colors cursor-pointer">
              Mock Blueprints
            </button>
            <button type="button" onClick={() => handleNavigate('pyqs')} className="hover:text-[#6EE0B8] transition-colors cursor-pointer">
              PYQ Archive
            </button>
            <button type="button" onClick={() => handleNavigate('practice')} className="hover:text-[#7CE4EE] transition-colors cursor-pointer">
              12 DMLT Subjects
            </button>
            <button type="button" onClick={() => handleNavigate('jobs')} className="hover:text-[#E5A83B] transition-colors cursor-pointer">
              Govt Job Portals
            </button>
            {isAdmin && (
              <button type="button" onClick={() => handleNavigate('admin')} className="text-[#E5A83B] hover:underline cursor-pointer">
                Admin Quality Console
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
