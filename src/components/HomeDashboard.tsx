import React from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileDown,
  GraduationCap,
  Microscope,
  Search,
  ShieldCheck,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { EXAMINATION_BLUEPRINTS } from '../data/examinations';
import { DMLT_SUBJECTS, SUBJECT_MAP } from '../data/syllabus';
import type {
  AppView,
  BookmarkRecord,
  ExaminationBlueprint,
  MistakeNotebookItem,
  QuestionItem,
  TestAttemptRecord,
} from '../types/exam';
import { analyzeStudentPerformance } from '../utils/performanceAnalytics';
import { getSubjectIcon, getSubjectTheme } from '../utils/subjectThemes';
import { MobileStreakHeroStrip, StudyStreakHub } from './StudyStreakHub';

export { getSubjectIcon };

interface HomeDashboardProps {
  allQuestions: QuestionItem[];
  attempts: TestAttemptRecord[];
  mistakes: MistakeNotebookItem[];
  bookmarks: BookmarkRecord[];
  streakDays: number;
  isSignedIn: boolean;
  userName?: string;
  onNavigate: (view: AppView) => void;
  onStartBlueprintMock: (bp: ExaminationBlueprint) => void;
  onStartDaily20: () => void;
  onStartSubjectQuickPractice: (subjectId: string) => void;
  onOpenAttemptResult: (attempt: TestAttemptRecord) => void;
  onSignIn: () => void;
}

const FEATURED_EXAM_ACCENTS = [
  {
    headerBg: 'bg-gradient-to-r from-[#087F8C] to-[#0B6673]',
    buttonBg: 'bg-[#087F8C] hover:bg-[#066570]',
    statHighlight: 'text-[#087F8C]',
  },
  {
    headerBg: 'bg-gradient-to-r from-[#4169D8] to-[#2B4EB5]',
    buttonBg: 'bg-[#4169D8] hover:bg-[#3155BE]',
    statHighlight: 'text-[#4169D8]',
  },
  {
    headerBg: 'bg-gradient-to-r from-[#16845D] to-[#116849]',
    buttonBg: 'bg-[#16845D] hover:bg-[#116849]',
    statHighlight: 'text-[#16845D]',
  },
];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  allQuestions,
  attempts,
  mistakes,
  bookmarks,
  streakDays,
  isSignedIn,
  userName,
  onNavigate,
  onStartBlueprintMock,
  onStartDaily20,
  onStartSubjectQuickPractice,
  onOpenAttemptResult,
  onSignIn,
}) => {
  const [heroImgFailed, setHeroImgFailed] = React.useState(false);
  const [heroSearch, setHeroSearch] = React.useState('');
  const [searchFocused, setSearchFocused] = React.useState(false);
  const [dailyGoal, setDailyGoal] = React.useState<number>(() => {
    try {
      const raw = localStorage.getItem('labexam_pro_daily_goal_v1');
      const parsed = raw ? Number(raw) : NaN;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 20;
    } catch {
      return 20;
    }
  });

  const handleChangeDailyGoal = React.useCallback((goal: number) => {
    setDailyGoal(goal);
    try {
      localStorage.setItem('labexam_pro_daily_goal_v1', String(goal));
    } catch {
      // Ignore storage error
    }
  }, []);

  const handleJumpToStreakHub = React.useCallback(() => {
    const el = document.getElementById('daily-streak-hub');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const approvedQuestions = React.useMemo(
    () => allQuestions.filter((q) => q.approvalState !== 'pending' && q.approvalState !== 'rejected'),
    [allQuestions],
  );

  const pyqQuestions = React.useMemo(
    () => approvedQuestions.filter((q) => q.category === 'verified_pyq' || Boolean(q.examAuthority && q.examYear)),
    [approvedQuestions],
  );

  // Real cross-attempt analytics via Personalized Improvement Engine
  const perf = React.useMemo(
    () => analyzeStudentPerformance(attempts, approvedQuestions),
    [attempts, approvedQuestions],
  );

  const subjectAccuracyLookup = React.useMemo(() => {
    const map: Record<string, { accuracy: number; total: number }> = {};
    if (!perf) return map;
    for (const s of perf.subjectAggregates) {
      map[s.subjectId] = { accuracy: s.accuracy, total: s.totalQuestions };
    }
    return map;
  }, [perf]);

  // Live instant search across Exams, Subjects, Topics, and PYQ concepts
  const searchResults = React.useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    if (q.length < 2) return null;

    const matchedExams = EXAMINATION_BLUEPRINTS.filter(
      (bp) =>
        bp.shortCode.toLowerCase().includes(q) ||
        bp.postName.toLowerCase().includes(q) ||
        bp.authority.toLowerCase().includes(q) ||
        bp.governmentType.toLowerCase().includes(q),
    ).slice(0, 3);

    const matchedSubjects = DMLT_SUBJECTS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.topics.some((t) => t.toLowerCase().includes(q)),
    ).slice(0, 4);

    const matchedQuestions = approvedQuestions.filter(
      (item) =>
        item.questionText.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        (item.subtopic || '').toLowerCase().includes(q),
    ).length;

    return { matchedExams, matchedSubjects, matchedQuestions };
  }, [heroSearch, approvedQuestions]);

  const accRingRadius = 38;
  const accRingCircumference = 2 * Math.PI * accRingRadius;
  const accRingOffset = accRingCircumference * (1 - (perf?.averageAccuracy ?? 0) / 100);

  const unmasteredMistakes = mistakes.filter((m) => !m.mastered).length;

  return (
    <div className="pb-24 md:pb-0">
      {/* =====================================================================
          1. DEEP NAVY TO ROYAL BLUE EDITORIAL HERO SECTION
      ===================================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B1930] via-[#142B49] to-[#1D3E78] text-white">
        <div className="lab-hero-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        {/* Subtle controlled architectural color washes */}
        <div
          className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#087F8C]/20 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-28 -left-20 w-[360px] h-[360px] rounded-full bg-[#4169D8]/20 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 md:pt-14 md:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              {/* Mobile-First Above-the-Fold Daily Streak Glance Bar */}
              <MobileStreakHeroStrip
                streakDays={streakDays}
                attempts={attempts}
                dailyGoal={dailyGoal}
                onStartDaily20={onStartDaily20}
                onJumpToTracker={handleJumpToStreakHub}
              />

              <p className="text-[15px] font-bold text-[#7CE4EE] tracking-wide mb-3">
                Odisha DMLT 2022 Syllabus · OSSSC · AIIMS CRE · DSSSB · ICMR · ESIC · RRB
              </p>

              <h1 className="text-[32px] sm:text-[42px] lg:text-[50px] font-extrabold text-white leading-[1.12] tracking-tight mb-5">
                Your Future in Medical Laboratory Technology Starts Here.
              </h1>

              <p className="text-base sm:text-[18px] text-[#D7E4F4] leading-[1.65] max-w-2xl mb-7">
                Prepare for government Laboratory Technician examinations with authentic previous-year questions, realistic mock tests and personalized learning.
              </p>

              {/* Quick Examination & Topic Search Bar */}
              <div className="relative max-w-2xl mb-7">
                <Search className="w-5 h-5 text-[#4D627A] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={heroSearch}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search exam (OSSSC, AIIMS CRE, RRB) or topic (Widal, HbA1c, EDTA)..."
                  className="w-full min-h-[54px] pl-12 pr-11 py-3 bg-white border border-white/20 focus:border-[#7CE4EE] rounded-xl text-base text-[#142B49] placeholder:text-[#4D627A] shadow-lg transition-colors"
                />
                {heroSearch && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setHeroSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#4D627A] hover:text-[#142B49] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                {searchFocused && searchResults && (
                  <div className="absolute left-0 right-0 mt-2 bg-white border border-[#D5E1EE] rounded-2xl shadow-2xl p-3 z-30 space-y-3 text-[#142B49]">
                    {searchResults.matchedExams.length > 0 && (
                      <div>
                        <p className="px-2.5 text-xs font-bold text-[#4D627A] mb-1">
                          Exam Blueprints
                        </p>
                        {searchResults.matchedExams.map((bp) => (
                          <button
                            key={bp.id}
                            type="button"
                            onMouseDown={() => onStartBlueprintMock(bp)}
                            className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#EAF1FA] flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="text-[15px] font-bold text-[#142B49]">
                              {bp.shortCode} — {bp.postName}
                            </span>
                            <span className="text-xs font-mono font-bold text-[#4169D8] shrink-0">
                              Start Mock →
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.matchedSubjects.length > 0 && (
                      <div>
                        <p className="px-2.5 text-xs font-bold text-[#4D627A] mb-1">
                          DMLT Subjects & Topics
                        </p>
                        {searchResults.matchedSubjects.map((s) => {
                          const theme = getSubjectTheme(s.id);
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onMouseDown={() => onStartSubjectQuickPractice(s.id)}
                              className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#F2F5F9] flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <span className="text-[15px] font-semibold text-[#142B49] flex items-center gap-2.5">
                                <span className={`w-7 h-7 rounded-lg ${theme.iconBg} text-white flex items-center justify-center shrink-0`}>
                                  {getSubjectIcon(s.id, 'w-4 h-4')}
                                </span>
                                <span>{s.name}</span>
                              </span>
                              <span className="text-xs font-bold text-[#087F8C] shrink-0">
                                Practice →
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {searchResults.matchedQuestions > 0 ? (
                      <button
                        type="button"
                        onMouseDown={() => onNavigate('pyqs')}
                        className="w-full text-left px-3 py-2.5 rounded-xl bg-[#E6F4ED] hover:bg-[#D5ECDF] text-[15px] font-bold text-[#142B49] flex items-center justify-between cursor-pointer"
                      >
                        <span>
                          {searchResults.matchedQuestions} matching questions in the verified bank
                        </span>
                        <span className="text-xs font-bold text-[#16845D]">Browse PYQs →</span>
                      </button>
                    ) : (
                      searchResults.matchedExams.length === 0 &&
                      searchResults.matchedSubjects.length === 0 && (
                        <p className="px-3 py-2 text-sm text-[#4D627A]">
                          No direct match for “{heroSearch}”. Try “Hematology”, “OSSSC”, “EDTA”, or “ELISA”.
                        </p>
                      )
                    )}
                  </div>
                )}
              </div>

              {/* 3 Clear Hero Action Buttons */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('mocks')}
                  className="min-h-[52px] px-6 py-3 bg-[#087F8C] hover:bg-[#066570] text-white font-bold text-base rounded-xl shadow-md flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start Free Mock Test</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('pyqs')}
                  className="min-h-[52px] px-6 py-3 bg-[#4169D8] hover:bg-[#3254B8] text-white font-bold text-base rounded-xl shadow-md flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Previous Papers</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('practice')}
                  className="min-h-[52px] px-5 py-3 bg-white/10 hover:bg-white/18 text-white border border-white/25 font-bold text-base rounded-xl flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore DMLT Subjects</span>
                </button>
              </div>
            </div>

            {/* Right Editorial Laboratory Visual Frame */}
            <div className="lg:col-span-5">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[300px] rounded-2xl overflow-hidden border border-white/18 shadow-2xl bg-[#0B1930]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_dmlt_medical_lab_1797495999660.jpg"
                    alt="Modern medical laboratory diagnostic bench with binocular compound microscope, vacutainer tubes, and pathology slides"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#142B49] via-[#1D3E78] to-[#087F8C]">
                    <Microscope className="w-12 h-12 text-[#7CE4EE] mb-3" />
                    <p className="text-white font-bold text-lg">Clinical Laboratory Exam Simulator</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1930]/95 via-[#0B1930]/65 to-transparent p-6">
                  <p className="text-xs font-mono font-bold text-[#E5A83B] mb-1.5">
                    CBT EXAM SIMULATOR · AUDIO READ-ALOUD · A4 PDF REPORTS
                  </p>
                  <p className="text-base font-bold text-white leading-snug">
                    Balanced A/B/C/D answer keys, board-accurate negative marking, and instant weak-topic diagnosis
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Visual Highlights Strip (Real Database Counts Only) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mt-9 pt-8 border-t border-white/15">
            <button
              type="button"
              onClick={() => onNavigate('pyqs')}
              className="text-left p-4 sm:p-5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/12 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-9 h-9 rounded-lg bg-[#16845D] text-white flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <span className="font-mono text-2xl font-extrabold tabular-nums text-[#6EE0B8]">
                  {pyqQuestions.length}
                </span>
              </div>
              <p className="text-base font-bold text-white">Verified PYQs</p>
              <p className="text-sm text-[#C7D9EE] mt-0.5">Exam-year tagged archive</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="text-left p-4 sm:p-5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/12 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-9 h-9 rounded-lg bg-[#087F8C] text-white flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </span>
                <span className="font-mono text-2xl font-extrabold tabular-nums text-[#7CE4EE]">
                  {DMLT_SUBJECTS.length}
                </span>
              </div>
              <p className="text-base font-bold text-white">DMLT Subjects</p>
              <p className="text-sm text-[#C7D9EE] mt-0.5">{approvedQuestions.length} audited questions</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('mocks')}
              className="text-left p-4 sm:p-5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/12 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-9 h-9 rounded-lg bg-[#4169D8] text-white flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </span>
                <span className="font-mono text-2xl font-extrabold tabular-nums text-[#A5C0FF]">
                  {EXAMINATION_BLUEPRINTS.length}
                </span>
              </div>
              <p className="text-base font-bold text-white">Govt Exam Patterns</p>
              <p className="text-sm text-[#C7D9EE] mt-0.5">OSSSC, AIIMS, DSSSB & more</p>
            </button>

            <button
              type="button"
              onClick={onStartDaily20}
              className="text-left p-4 sm:p-5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/12 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-9 h-9 rounded-lg bg-[#E5A83B] text-[#0B1930] flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </span>
                <span className="font-mono text-2xl font-extrabold tabular-nums text-[#F4CA74]">
                  100%
                </span>
              </div>
              <p className="text-base font-bold text-white">Free Access</p>
              <p className="text-sm text-[#C7D9EE] mt-0.5">All mocks, PYQs & A4 PDFs</p>
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. WARM IVORY BAND: GAMIFIED DAILY STUDY STREAK, MILESTONES & DMLT QUOTES
      ===================================================================== */}
      <StudyStreakHub
        attempts={attempts}
        streakDays={streakDays}
        isSignedIn={isSignedIn}
        dailyGoal={dailyGoal}
        onChangeDailyGoal={handleChangeDailyGoal}
        onStartDaily20={onStartDaily20}
        onNavigateMocks={() => onNavigate('mocks')}
      />

      {/* =====================================================================
          3. ICE BLUE BAND: STUDENT PREPARATION DASHBOARD + DAILY 20 & NOTEBOOK
      ===================================================================== */}
      <section className="bg-[#EAF1FA] border-b border-[#D2DFEE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Student Preparation Dashboard Card */}
            <div className="lg:col-span-8 bg-white border border-[#D2DFEE] rounded-2xl overflow-hidden shadow-sm">
              {/* Rich Navy Welcome Header Strip */}
              <div className="bg-gradient-to-r from-[#142B49] via-[#1C3A66] to-[#264D8B] px-6 sm:px-7 py-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono font-bold text-[#7CE4EE] mb-1">
                    PERSONALIZED STUDENT DASHBOARD
                  </p>
                  <h2 className="text-[24px] sm:text-[28px] font-extrabold text-white leading-tight">
                    {userName ? `Welcome back, ${userName.split(' ')[0]}` : 'Your Preparation Analytics'}
                  </h2>
                  <p className="text-sm sm:text-[15px] text-[#D2E2F5] mt-1">
                    {isSignedIn
                      ? 'Live cloud progress synced across your smartphone and desktop.'
                      : 'Real metrics calculated strictly from your completed tests. Sign in to sync across devices.'}
                  </p>
                </div>
                {!isSignedIn && (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="self-start sm:self-auto min-h-[44px] px-5 py-2.5 text-[15px] font-bold text-[#0B1930] bg-[#E5A83B] hover:bg-[#D4972C] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Save Progress Free
                  </button>
                )}
              </div>

              <div className="p-6 sm:p-7">
                {!perf ? (
                  <div>
                    <p className="text-[19px] font-bold text-[#142B49] mb-2">
                      Take your first diagnostic test to unlock live analytics
                    </p>
                    <p className="text-base text-[#4D627A] leading-relaxed mb-6 max-w-2xl">
                      We display only genuine performance data — never placeholder scores. Finish a 20-question sprint or government blueprint mock to activate subject progress bars, weak-topic tracking, and mistake analytics.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-5 rounded-xl bg-[#EAF1FA] border border-[#C7D8F2]">
                        <p className="text-xs font-mono font-bold text-[#4169D8] mb-1.5">STEP 01</p>
                        <p className="text-base font-bold text-[#142B49]">Take a Diagnostic Test</p>
                        <p className="text-sm text-[#4D627A] mt-1">Start Daily 20 or OSSSC LT Blueprint</p>
                      </div>
                      <div className="p-5 rounded-xl bg-[#E6F4ED] border border-[#BEE2D0]">
                        <p className="text-xs font-mono font-bold text-[#16845D] mb-1.5">STEP 02</p>
                        <p className="text-base font-bold text-[#142B49]">Pinpoint Weak Topics</p>
                        <p className="text-sm text-[#4D627A] mt-1">Mistakes auto-save with explanations</p>
                      </div>
                      <div className="p-5 rounded-xl bg-[#F5F1E9] border border-[#E5D5B5]">
                        <p className="text-xs font-mono font-bold text-[#B3740D] mb-1.5">STEP 03</p>
                        <p className="text-base font-bold text-[#142B49]">Download A4 Study PDF</p>
                        <p className="text-sm text-[#4D627A] mt-1">Revise wrong questions offline anytime</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Accuracy Ring + 4 Coordinated Color KPI Tiles */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-4 p-4 rounded-2xl bg-[#F2F5F9] border border-[#D5E1EE] flex items-center gap-4">
                        <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
                            <circle cx="48" cy="48" r={accRingRadius} fill="none" stroke="#D7E3F0" strokeWidth="8" />
                            <circle
                              cx="48"
                              cy="48"
                              r={accRingRadius}
                              fill="none"
                              stroke="#16845D"
                              strokeWidth="8"
                              strokeLinecap="round"
                              strokeDasharray={accRingCircumference}
                              strokeDashoffset={accRingOffset}
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-xl font-extrabold font-mono tabular-nums text-[#142B49]">
                              {perf.averageAccuracy}%
                            </span>
                            <span className="text-[11px] font-bold text-[#16845D]">Accuracy</span>
                          </div>
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#4D627A]">Overall Readiness</p>
                          <p className="text-base font-extrabold text-[#142B49] mt-0.5">
                            {perf.coveredSubjectsCount}/12 Subjects
                          </p>
                          <p className="text-xs font-mono text-[#087F8C] font-bold mt-1">
                            {perf.accuracyTrendDelta !== null
                              ? `${perf.accuracyTrendDelta >= 0 ? '+' : ''}${perf.accuracyTrendDelta}% vs prev`
                              : `${perf.avgSecondsPerQuestion}s / Q avg`}
                          </p>
                        </div>
                      </div>

                      <div className="sm:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-4 rounded-xl bg-[#EAF1FA] border border-[#C6D8F2]">
                          <p className="text-xs font-bold text-[#2D4FB3]">Tests Done</p>
                          <p className="text-2xl font-extrabold font-mono tabular-nums text-[#142B49] mt-1">
                            {perf.totalAttempts}
                          </p>
                          <p className="text-xs text-[#4D627A] mt-0.5 font-mono tabular-nums">
                            {perf.totalQuestionsSolved} Qs
                          </p>
                        </div>
                        <div className="p-4 rounded-xl bg-[#E6F4F6] border border-[#BFE0E6]">
                          <p className="text-xs font-bold text-[#087F8C]">Avg Score</p>
                          <p className="text-2xl font-extrabold font-mono tabular-nums text-[#087F8C] mt-1">
                            {perf.averageScorePct}%
                          </p>
                          <p className="text-xs text-[#4D627A] mt-0.5 font-mono tabular-nums">
                            Best {perf.highestScorePct}%
                          </p>
                        </div>
                        <div className="p-4 rounded-xl bg-[#E6F4ED] border border-[#BFE2CF]">
                          <p className="text-xs font-bold text-[#16845D]">Best Subject</p>
                          <p className="text-sm font-extrabold text-[#142B49] mt-1.5 line-clamp-2 leading-tight">
                            {perf.strongestSubject?.subjectName || 'Building'}
                          </p>
                        </div>
                        <div className="p-4 rounded-xl bg-[#FAF2E1] border border-[#E9D3A3]">
                          <p className="text-xs font-bold text-[#99630A]">Bookmarked</p>
                          <p className="text-2xl font-extrabold font-mono tabular-nums text-[#142B49] mt-1 flex items-center gap-1">
                            <Bookmark className="w-4 h-4 text-[#E5A83B]" />
                            {bookmarks.length}
                          </p>
                          <p className="text-xs text-[#4D627A] mt-0.5">{unmasteredMistakes} mistakes</p>
                        </div>
                      </div>
                    </div>

                    {/* Personalized Weak-Topic Insight */}
                    <div className="p-5 rounded-xl bg-[#E6F4ED] border border-[#16845D]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-mono font-bold text-[#16845D]">
                          WEAK-TOPIC DIAGNOSIS & RECOMMENDATION
                        </p>
                        <p className="text-[15px] sm:text-base text-[#142B49] leading-relaxed">
                          {perf.narrativeInsight}
                        </p>
                      </div>
                      {perf.weakestSubject && (
                        <button
                          type="button"
                          onClick={() => onStartSubjectQuickPractice(perf.weakestSubject!.subjectId)}
                          className="min-h-[46px] px-5 py-2.5 bg-[#142B49] hover:bg-[#0B1930] text-white text-[15px] font-bold rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                        >
                          Practice {perf.weakestSubject.subjectName}
                        </button>
                      )}
                    </div>

                    {/* Subject Performance Bars */}
                    {perf.subjectAggregates.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-lg font-bold text-[#142B49]">Subject Performance</h3>
                          <span className="text-xs font-mono font-bold text-[#4D627A]">
                            {perf.subjectAggregates.length}/12 subjects practiced
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {perf.subjectAggregates.slice(0, 6).map((sub) => {
                            const theme = getSubjectTheme(sub.subjectId);
                            return (
                              <button
                                key={sub.subjectId}
                                type="button"
                                onClick={() => onStartSubjectQuickPractice(sub.subjectId)}
                                className="text-left p-3.5 rounded-xl bg-[#F2F5F9] hover:bg-[#EAF1FA] border border-[#D5E1EE] transition-colors cursor-pointer"
                              >
                                <div className="flex items-center justify-between text-sm mb-2">
                                  <span className="font-bold text-[#142B49] flex items-center gap-2 truncate pr-2">
                                    <span className={theme.iconText}>{getSubjectIcon(sub.subjectId, 'w-4 h-4')}</span>
                                    <span className="truncate">{sub.subjectName}</span>
                                  </span>
                                  <span
                                    className={`font-mono font-bold tabular-nums shrink-0 ${
                                      sub.accuracy < 55
                                        ? 'text-[#D15B41]'
                                        : sub.accuracy < 75
                                          ? 'text-[#B3740D]'
                                          : 'text-[#16845D]'
                                    }`}
                                  >
                                    {sub.accuracy}%
                                  </span>
                                </div>
                                <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-[#D5E1EE]">
                                  <div
                                    className="h-full rounded-full transition-all"
                                    style={{
                                      width: `${Math.max(5, sub.accuracy)}%`,
                                      backgroundColor: theme.accentHex,
                                    }}
                                  />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Recent Completed Attempts */}
                    <div>
                      <h3 className="text-lg font-bold text-[#142B49] mb-3">Recent Attempts</h3>
                      <div className="divide-y divide-[#E4ECF5] border border-[#D5E1EE] rounded-xl overflow-hidden">
                        {attempts.slice(0, 3).map((att) => (
                          <button
                            key={att.id}
                            type="button"
                            onClick={() => onOpenAttemptResult(att)}
                            className="w-full text-left px-4 py-4 bg-white hover:bg-[#EAF1FA]/60 flex items-center justify-between gap-4 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-base font-bold text-[#142B49] truncate">{att.title}</p>
                              <p className="text-sm text-[#4D627A] mt-0.5">
                                {new Date(att.createdAt).toLocaleDateString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })}{' '}
                                · Accuracy {att.accuracy}% · Weakest: {att.weakestSubject}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-base font-extrabold font-mono tabular-nums text-[#4169D8]">
                                {att.score}/{att.maxScore}
                              </p>
                              <p className="text-xs font-bold text-[#087F8C]">Open report →</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Daily 20 Challenge + Wrong Answer Notebook + Bookmarks */}
            <div className="lg:col-span-4 flex flex-col gap-5">
              <div className="bg-gradient-to-br from-[#2B4EB5] via-[#1B3A7A] to-[#0B1930] text-white rounded-2xl p-6 sm:p-7 flex-1 flex flex-col justify-between shadow-md">
                <div>
                  <p className="text-xs font-mono font-bold text-[#E5A83B] mb-2">
                    DAILY CHALLENGE · 20 QUESTIONS · 20 MIN
                  </p>
                  <h2 className="text-[22px] font-extrabold text-white mb-2.5">
                    Daily 20 Weak-Topic Sprint
                  </h2>
                  <p className="text-[15px] text-[#D7E4F5] leading-relaxed mb-6">
                    Prioritizes unseen questions and your lowest-scoring DMLT subjects with balanced A/B/C/D options and OSSSC -0.25 negative marking.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onStartDaily20}
                  className="w-full min-h-[50px] px-5 py-3 bg-[#087F8C] hover:bg-[#066570] text-white font-bold text-base rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                >
                  <Target className="w-5 h-5" />
                  <span>Start Daily 20 Now</span>
                </button>
              </div>

              <div className="bg-[#E6F4ED] border border-[#B8DEC9] rounded-2xl p-6">
                <p className="text-xs font-mono font-bold text-[#16845D] mb-1">
                  REVISION & BOOKMARKS
                </p>
                <h3 className="text-[19px] font-extrabold text-[#142B49] mb-2">
                  Wrong Answer Notebook
                </h3>
                <p className="text-[15px] text-[#355248] leading-relaxed mb-4">
                  Incorrect answers auto-log with full explanations and export cleanly to an A4 revision PDF.
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-[#C4E4D3]">
                  <span className="text-[15px] font-mono font-bold tabular-nums text-[#142B49]">
                    {unmasteredMistakes} mistakes · {bookmarks.length} saved
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('revision')}
                    className="text-[15px] font-bold text-[#16845D] hover:text-[#142B49] flex items-center gap-1 cursor-pointer"
                  >
                    <span>Open Hub</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. DEEP NAVY ARCHITECTURAL BAND: FEATURED GOVERNMENT MOCK TESTS
      ===================================================================== */}
      <section className="bg-gradient-to-b from-[#142B49] to-[#0B1930] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-sm font-bold text-[#E5A83B] mb-1">
                Authoritative Recruitment Blueprints · Non-Repeating Sets
              </p>
              <h2 className="text-[26px] sm:text-[32px] font-extrabold text-white">
                Government Laboratory Technician Mock Tests
              </h2>
              <p className="text-base text-[#C7D9EE] mt-1.5 max-w-2xl">
                Simulate real board marking schemes, timers, negative marking rules, and exact section splits.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mocks')}
              className="min-h-[46px] px-5 py-2.5 bg-white/12 hover:bg-white/20 text-white border border-white/20 text-[15px] font-bold rounded-xl flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>All {EXAMINATION_BLUEPRINTS.length} Exam Blueprints</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EXAMINATION_BLUEPRINTS.slice(0, 3).map((bp, idx) => {
              const accent = FEATURED_EXAM_ACCENTS[idx % FEATURED_EXAM_ACCENTS.length];
              return (
                <div
                  key={bp.id}
                  className="bg-white text-[#142B49] rounded-2xl overflow-hidden shadow-lg flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className={`${accent.headerBg} px-6 py-4 text-white`}>
                      <p className="text-xs font-mono font-bold text-white/85">
                        {bp.governmentType} · {bp.patternYear}
                      </p>
                      <h3 className="text-[20px] font-extrabold text-white mt-1">
                        {bp.shortCode} {bp.postName}
                      </h3>
                    </div>

                    <div className="p-6">
                      <p className="text-[15px] text-[#4D627A] leading-relaxed mb-5 line-clamp-2">
                        {bp.patternNote}
                      </p>

                      <div className="grid grid-cols-3 gap-2 py-3.5 px-2 rounded-xl bg-[#F2F5F9] border border-[#DCE6F2] text-center mb-5">
                        <div>
                          <p className="text-xs text-[#4D627A]">Questions</p>
                          <p className={`text-base font-extrabold font-mono tabular-nums mt-0.5 ${accent.statHighlight}`}>
                            {bp.totalOfficialQuestions}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[#4D627A]">Duration</p>
                          <p className="text-base font-extrabold font-mono tabular-nums text-[#142B49] mt-0.5">
                            {bp.durationMinutes}m
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[#4D627A]">Negative</p>
                          <p className="text-base font-extrabold font-mono tabular-nums text-[#D15B41] mt-0.5">
                            {bp.negativeMarking > 0 ? `-${bp.negativeMarking}` : 'None'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onStartBlueprintMock(bp)}
                        className={`w-full min-h-[48px] px-4 py-2.5 ${accent.buttonBg} text-white text-[15px] font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer`}
                      >
                        <span>Start {bp.shortCode} Mock</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. COLORFUL 12-SUBJECT DMLT LIBRARY (DISTINCT COORDINATED PALETTES)
      ===================================================================== */}
      <section className="bg-[#F2F5F9] lab-soft-dots border-b border-[#D8E3EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-sm font-bold text-[#087F8C] mb-1">
                Odisha Govt. DMLT Revised 2022 Syllabus · Color-Coded Mastery Library
              </p>
              <h2 className="text-[26px] sm:text-[32px] font-extrabold text-[#142B49]">
                Complete 12-Subject DMLT Library
              </h2>
              <p className="text-base sm:text-[17px] text-[#4D627A] mt-1.5 max-w-2xl">
                Every clinical discipline has its own topic structure, verified question pool, and progress tracker.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="min-h-[46px] px-5 py-2.5 bg-[#142B49] hover:bg-[#0B1930] text-white text-[15px] font-bold rounded-xl flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>Custom Topic Builder</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {DMLT_SUBJECTS.map((subj) => {
              const theme = getSubjectTheme(subj.id);
              const count = approvedQuestions.filter((q) => q.subjectId === subj.id).length;
              const userAcc = subjectAccuracyLookup[subj.id];
              const progressPct = userAcc ? userAcc.accuracy : Math.min(100, Math.round((count / 14) * 100));

              return (
                <article
                  key={subj.id}
                  className={`rounded-2xl overflow-hidden border shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between ${theme.ringAccent}`}
                  style={{
                    backgroundColor: theme.layoutVariant === 'tinted-panel' ? theme.tintHex : '#FFFFFF',
                    borderColor: theme.borderHex,
                  }}
                >
                  {/* Top visual identity variation across subjects */}
                  {theme.layoutVariant === 'top-band' && (
                    <div className="h-2 w-full" style={{ backgroundColor: theme.accentHex }} />
                  )}

                  <div
                    className={`px-6 pt-5 pb-4 ${
                      theme.layoutVariant === 'header-wash' ? theme.headerBg : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3.5">
                      <div
                        className={`w-12 h-12 rounded-xl ${theme.iconBg} text-white flex items-center justify-center shadow-sm shrink-0`}
                      >
                        {getSubjectIcon(subj.id, 'w-6 h-6')}
                      </div>
                      <div className="text-right">
                        <p className={`text-xs font-mono font-bold ${theme.subtleText}`}>
                          SUBJECT {subj.code} · {subj.dmltYear}
                        </p>
                        <p className="text-sm font-mono font-bold tabular-nums text-[#142B49] mt-0.5">
                          {subj.topics.length} topics · {count} Qs
                        </p>
                      </div>
                    </div>

                    <h3 className="text-[20px] font-extrabold text-[#142B49] leading-snug mb-1.5">
                      {subj.name}
                    </h3>
                    <p className="text-[15px] text-[#4D627A] leading-relaxed line-clamp-2">
                      {subj.description}
                    </p>
                  </div>

                  <div className="px-6 pb-5 pt-3 space-y-3.5">
                    {/* Progress indicator: real accuracy when attempted, bank availability when new */}
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                        <span className="text-[#4D627A]">
                          {userAcc ? `Your accuracy (${userAcc.total} Qs)` : `${count} verified questions ready`}
                        </span>
                        <span className={`font-mono font-bold tabular-nums ${theme.subtleText}`}>
                          {userAcc ? `${userAcc.accuracy}%` : 'Ready'}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white/90 border border-black/8 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.max(8, progressPct)}%`,
                            backgroundColor: theme.accentHex,
                          }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onStartSubjectQuickPractice(subj.id)}
                      className={`w-full min-h-[46px] px-4 py-2.5 text-white text-[15px] font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer ${theme.iconBg} ${theme.buttonHover}`}
                    >
                      <span>Start Practice</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. ICE BLUE BAND: PREVIOUS-YEAR QUESTIONS PREVIEW STRIP
      ===================================================================== */}
      <section className="bg-[#EAF1FA] border-b border-[#D2DFEE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-sm font-bold text-[#16845D] mb-1">
                Strict Source Transparency · Exam-Year Tagged Archive
              </p>
              <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#142B49]">
                Previous-Year Questions Preview
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('pyqs')}
              className="text-[15px] font-bold text-[#16845D] hover:text-[#142B49] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open Full PYQ Bank ({pyqQuestions.length})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {pyqQuestions.slice(0, 3).map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => onNavigate('pyqs')}
                className="text-left p-6 rounded-2xl bg-white hover:bg-[#FAFDFB] border border-[#C9D9EC] hover:border-[#16845D] shadow-sm transition-all flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-mono font-bold text-[#B3740D] mb-2">
                    {q.examAuthority || 'Govt LT'} · {q.examYear || 'PYQ'}
                    <span className="text-[#4D627A] font-sans font-semibold">
                      {' '}· {SUBJECT_MAP[q.subjectId]?.name}
                    </span>
                  </p>
                  <p className="text-[17px] font-bold text-[#142B49] leading-snug line-clamp-3">
                    {q.questionText}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#EAF1FA] flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-[#16845D]">{q.verificationStatus}</span>
                  <span className="text-[#4169D8]">Solve →</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. SOFT MINT LEARNING BAND: QUALITY GUARANTEES & OFFICIAL JOB PORTALS
      ===================================================================== */}
      <section className="bg-[#E6F4ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-14 space-y-8">
          <div>
            <p className="text-sm font-bold text-[#16845D] mb-1">
              Engineered for Mobile-First DMLT Government Candidates
            </p>
            <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#142B49]">
              Why Serious Laboratory Aspirants Trust LABEXAM PRO
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#C2E2D1] rounded-2xl p-6 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-[#087F8C] text-white flex items-center justify-center mb-4">
                <ClipboardList className="w-5 h-5" />
              </div>
              <h3 className="text-[19px] font-extrabold text-[#142B49] mb-1.5">Balanced Non-Repeating Sets</h3>
              <p className="text-[15px] text-[#4D627A] leading-relaxed">
                Correct keys are evenly balanced across A, B, C, and D with unseen questions always prioritized first.
              </p>
            </div>
            <div className="bg-white border border-[#C2E2D1] rounded-2xl p-6 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-[#16845D] text-white flex items-center justify-center mb-4">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-[19px] font-extrabold text-[#142B49] mb-1.5">Strict Source Honesty</h3>
              <p className="text-[15px] text-[#4D627A] leading-relaxed">
                Every entry displays its recruitment board, exam year, syllabus mapping, and verification status transparently.
              </p>
            </div>
            <div className="bg-white border border-[#C2E2D1] rounded-2xl p-6 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-[#4169D8] text-white flex items-center justify-center mb-4">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-[19px] font-extrabold text-[#142B49] mb-1.5">Topic-Level Analytics</h3>
              <p className="text-[15px] text-[#4D627A] leading-relaxed">
                Instant subject and chapter breakdown, pacing diagnosis, and personalized 3-day revision plans.
              </p>
            </div>
            <div className="bg-white border border-[#C2E2D1] rounded-2xl p-6 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-[#E5A83B] text-[#0B1930] flex items-center justify-center mb-4">
                <FileDown className="w-5 h-5" />
              </div>
              <h3 className="text-[19px] font-extrabold text-[#142B49] mb-1.5">Offline A4 Revision PDF</h3>
              <p className="text-[15px] text-[#4D627A] leading-relaxed">
                Export complete solution booklets and your personal Wrong Answer Notebook as printable A4 PDFs.
              </p>
            </div>
          </div>

          {/* Warm Recruitment Directory Callout */}
          <div className="bg-[#142B49] text-white rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
            <div className="flex items-start gap-3.5">
              <span className="w-11 h-11 rounded-xl bg-[#E5A83B] text-[#0B1930] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-[19px] font-extrabold text-white">
                  Official DMLT Government Recruitment Portals
                </h3>
                <p className="text-[15px] text-[#D2E2F5] mt-0.5">
                  Direct verified links to OSSSC, AIIMS CRE, DSSSB, ICMR, ESIC, RRB, and NHM Odisha recruitment portals.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="min-h-[48px] px-6 py-2.5 bg-[#E5A83B] hover:bg-[#D4972C] text-[#0B1930] text-[15px] font-extrabold rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Open Govt Job Portals
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
