import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  FileDown,
  Flag,
  MinusCircle,
  RotateCcw,
  Target,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { computeTopicPerformance, normalizeDifficulty } from '../data/questionBank';
import { SUBJECT_MAP } from '../data/syllabus';
import { downloadTestResultPdf } from '../services/pdfGenerator';
import type { QuestionItem, TestAttemptRecord } from '../types/exam';
import { analyzeStudentPerformance } from '../utils/performanceAnalytics';
import { getSubjectTheme } from '../utils/subjectThemes';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

interface ResultsAnalyticsViewProps {
  attempt: TestAttemptRecord;
  allAttempts: TestAttemptRecord[];
  allQuestions: QuestionItem[];
  questions: QuestionItem[];
  displayAnswers?: Record<string, number>;
  bookmarkedIds: Set<string>;
  onToggleBookmark: (q: QuestionItem) => void;
  onRetryIncorrect: (wrongQuestions: QuestionItem[]) => void;
  onPracticeSubject: (subjectId: string) => void;
  onStartAnotherMock: () => void;
  onFlagQuestion: (questionId: string, reason: string) => Promise<void>;
  onBackHome: () => void;
}

export const ResultsAnalyticsView: React.FC<ResultsAnalyticsViewProps> = ({
  attempt,
  allAttempts,
  allQuestions,
  questions,
  displayAnswers,
  bookmarkedIds,
  onToggleBookmark,
  onRetryIncorrect,
  onPracticeSubject,
  onStartAnotherMock,
  onFlagQuestion,
  onBackHome,
}) => {
  const [filterStatus, setFilterStatus] = React.useState<'all' | 'wrong' | 'unanswered' | 'correct'>('all');
  const [flagModalQuestionId, setFlagModalQuestionId] = React.useState<string | null>(null);
  const [flagReason, setFlagReason] = React.useState('');
  const [flagStatusMsg, setFlagStatusMsg] = React.useState<string | null>(null);

  // Use displayAnswers right after live exam submission so A/B/C/D match the shuffled options seen on screen
  const effectiveAnswers = displayAnswers ?? attempt.answers;

  const pdfAttemptSnapshot = React.useMemo<TestAttemptRecord>(
    () => ({ ...attempt, answers: effectiveAnswers }),
    [attempt, effectiveAnswers],
  );

  const subjectRows = React.useMemo(
    () => Object.values(attempt.subjectStats).sort((a, b) => a.accuracy - b.accuracy),
    [attempt.subjectStats],
  );

  const topicRows = React.useMemo(
    () => computeTopicPerformance(questions, effectiveAnswers),
    [questions, effectiveAnswers],
  );

  const crossAttemptAnalytics = React.useMemo(
    () => analyzeStudentPerformance(allAttempts, allQuestions),
    [allAttempts, allQuestions],
  );

  const wrongQuestions = React.useMemo(
    () =>
      questions.filter(
        (q) => effectiveAnswers[q.id] !== undefined && effectiveAnswers[q.id] !== q.correctIndex,
      ),
    [questions, effectiveAnswers],
  );

  const filteredQuestions = React.useMemo(() => {
    return questions.filter((q) => {
      const sel = effectiveAnswers[q.id];
      if (filterStatus === 'wrong') return sel !== undefined && sel !== q.correctIndex;
      if (filterStatus === 'unanswered') return sel === undefined;
      if (filterStatus === 'correct') return sel === q.correctIndex;
      return true;
    });
  }, [questions, effectiveAnswers, filterStatus]);

  const mins = Math.floor(attempt.timeSpentSec / 60);
  const secs = attempt.timeSpentSec % 60;
  const avgSecPerQ =
    attempt.attemptedCount > 0 ? Math.round(attempt.timeSpentSec / attempt.attemptedCount) : 0;
  const scorePct =
    attempt.maxScore > 0 ? Math.max(0, Math.round((attempt.score / attempt.maxScore) * 100)) : 0;

  const pieData = React.useMemo(
    () => [
      { name: 'Correct', value: attempt.correctCount, color: '#16845D' },
      { name: 'Incorrect', value: attempt.wrongCount, color: '#E77960' },
      { name: 'Unanswered', value: attempt.unansweredCount, color: '#E5A83B' },
    ].filter((d) => d.value > 0),
    [attempt.correctCount, attempt.wrongCount, attempt.unansweredCount],
  );

  const weakestSubjects = subjectRows.filter((s) => s.accuracy < 65);
  const primaryWeak = subjectRows[0];
  const strongestSubj = subjectRows[subjectRows.length - 1];

  const handleSubmitFlag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagModalQuestionId || !flagReason.trim()) return;
    await onFlagQuestion(flagModalQuestionId, flagReason.trim());
    setFlagModalQuestionId(null);
    setFlagReason('');
    setFlagStatusMsg('Flag submitted for admin answer-key verification.');
    window.setTimeout(() => setFlagStatusMsg(null), 4000);
  };

  return (
    <div className="pb-28 md:pb-16">
      {/* 1. DEEP NAVY TO ROYAL BLUE SCOREBOARD HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B1930] via-[#142B49] to-[#234894] text-white border-b border-white/10">
        <div className="lab-hero-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 md:py-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="text-[15px] font-bold text-[#A5C0FF] hover:text-white flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </button>

            {flagStatusMsg && (
              <p className="text-sm font-bold text-[#6EE0B8]">{flagStatusMsg}</p>
            )}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-mono font-bold text-[#7CE4EE] mb-1.5">
                EXAMINATION RESULT REPORT · {new Date(attempt.createdAt).toLocaleDateString('en-IN')}
              </p>
              <h1 className="text-[28px] sm:text-[36px] font-extrabold text-white leading-tight mb-2">
                {attempt.title}
              </h1>
              <p className="text-[15px] sm:text-base text-[#D2E2F5]">
                Time taken: <span className="font-mono tabular-nums text-white font-bold">{mins}m {secs}s</span> · Avg{' '}
                <span className="font-mono tabular-nums text-white font-bold">{avgSecPerQ}s</span>/attempted Q · Negative deducted:{' '}
                <span className="font-mono tabular-nums text-[#E5A83B] font-bold">-{attempt.negativeMarks}</span>
              </p>
            </div>

            {/* Scoreboard Highlight Strip */}
            <div className="flex flex-wrap items-center gap-5 bg-[#0B1930]/80 border border-white/15 rounded-2xl px-6 py-4 self-start lg:self-auto shadow-lg">
              <div>
                <p className="text-xs font-semibold text-[#A5C0FF]">Obtained Marks</p>
                <p className="text-3xl font-extrabold font-mono tabular-nums text-white mt-0.5">
                  {attempt.score}
                  <span className="text-lg font-medium text-white/65">/{attempt.maxScore}</span>
                </p>
              </div>
              <div className="h-11 w-px bg-white/15" />
              <div>
                <p className="text-xs font-semibold text-[#F4CA74]">Percentage</p>
                <p className="text-3xl font-extrabold font-mono tabular-nums text-[#E5A83B] mt-0.5">
                  {scorePct}%
                </p>
              </div>
              <div className="h-11 w-px bg-white/15" />
              <div>
                <p className="text-xs font-semibold text-[#6EE0B8]">Accuracy</p>
                <p className="text-3xl font-extrabold font-mono tabular-nums text-[#6EE0B8] mt-0.5">
                  {attempt.accuracy}%
                </p>
              </div>
            </div>
          </div>

          {/* 4 Color-Coded Semantic Breakdown Cards (Emerald, Coral, Amber, Royal Blue) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
            <div className="bg-[#E6F4ED] text-[#142B49] rounded-xl p-4 border border-[#16845D]/30">
              <p className="text-xs font-bold text-[#16845D]">Correct Answers</p>
              <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#16845D] mt-0.5">
                {attempt.correctCount}
              </p>
            </div>
            <div className="bg-[#FDF1ED] text-[#142B49] rounded-xl p-4 border border-[#E77960]/40">
              <p className="text-xs font-bold text-[#C84332]">Incorrect Answers</p>
              <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#C84332] mt-0.5">
                {attempt.wrongCount}
              </p>
            </div>
            <div className="bg-[#FAF2E1] text-[#142B49] rounded-xl p-4 border border-[#E5A83B]/50">
              <p className="text-xs font-bold text-[#9E650A]">Unanswered Questions</p>
              <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#9E650A] mt-0.5">
                {attempt.unansweredCount}
              </p>
            </div>
            <div className="bg-[#EAF1FA] text-[#142B49] rounded-xl p-4 border border-[#4169D8]/35">
              <p className="text-xs font-bold text-[#2D4FB3]">Overall Performance</p>
              <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#4169D8] mt-0.5">
                {scorePct}%
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* 2. ACTION STRIP: PDF DOWNLOADS & TARGETED RETRIES */}
        <section className="bg-white border border-[#D2DFEE] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center gap-3 shadow-sm">
          <button
            type="button"
            onClick={() => downloadTestResultPdf(pdfAttemptSnapshot, questions, true, false)}
            className="min-h-[48px] px-5 py-2.5 bg-[#087F8C] hover:bg-[#066570] text-white font-bold text-[15px] rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            <span>Download Full Solutions PDF</span>
          </button>

          <button
            type="button"
            onClick={() => downloadTestResultPdf(pdfAttemptSnapshot, questions, false, false)}
            className="min-h-[48px] px-5 py-2.5 bg-[#EAF1FA] hover:bg-[#DCE7F6] text-[#142B49] border border-[#C2D6F0] font-bold text-[15px] rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4 text-[#4169D8]" />
            <span>Answer Key PDF</span>
          </button>

          {wrongQuestions.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => downloadTestResultPdf(pdfAttemptSnapshot, questions, true, true)}
                className="min-h-[48px] px-5 py-2.5 bg-[#FDF1ED] hover:bg-[#FBE4DC] text-[#C84332] border border-[#E77960]/50 font-bold text-[15px] rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Incorrect Sheet PDF ({wrongQuestions.length})</span>
              </button>

              <button
                type="button"
                onClick={() => onRetryIncorrect(wrongQuestions)}
                className="min-h-[48px] px-5 py-2.5 bg-[#142B49] hover:bg-[#0B1930] text-white font-bold text-[15px] rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#E5A83B]" />
                <span>Retry Incorrect Questions</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onStartAnotherMock}
            className="min-h-[48px] px-5 py-2.5 bg-[#4169D8] hover:bg-[#3254B8] text-white font-bold text-[15px] rounded-xl transition-colors cursor-pointer"
          >
            Start New Mock
          </button>
        </section>

        {/* 3. SUBJECT-WISE CHART + RESPONSE BREAKDOWN DONUT + PERSONALIZED ENGINE */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-[#D2DFEE] rounded-2xl p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <h2 className="text-[21px] font-extrabold text-[#142B49]">Subject-Wise Accuracy (%)</h2>
                <span className="text-xs font-mono font-bold text-[#4D627A]">
                  Emerald ≥75% · Amber 55–74% · Coral &lt;55%
                </span>
              </div>
              <p className="text-[15px] text-[#4D627A] mb-5">
                Calculated directly from your attempt. Coral bars flag priority revision subjects.
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={subjectRows.map((r) => ({
                      name: SUBJECT_MAP[r.subjectId]?.shortName || r.subjectName,
                      accuracy: r.accuracy,
                      correct: r.correct,
                      total: r.total,
                    }))}
                    layout="vertical"
                    margin={{ top: 5, right: 24, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#DCE6F2" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: '#4D627A' }} unit="%" />
                    <YAxis type="category" dataKey="name" width={116} tick={{ fontSize: 12, fill: '#142B49', fontWeight: 600 }} />
                    <Tooltip
                      formatter={(value) => [`${value ?? 0}%`, 'Accuracy']}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #C9D9EC',
                        fontSize: '14px',
                      }}
                    />
                    <Bar dataKey="accuracy" radius={[0, 6, 6, 0]} barSize={22}>
                      {subjectRows.map((entry) => (
                        <Cell
                          key={entry.subjectId}
                          fill={
                            entry.accuracy >= 75
                              ? '#16845D'
                              : entry.accuracy >= 55
                                ? '#E5A83B'
                                : '#E77960'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Answer Distribution Donut Chart */}
            <div className="bg-white border border-[#D2DFEE] rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-6">
              <div className="w-44 h-44 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={74}
                      paddingAngle={2}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2.5 w-full">
                <h3 className="text-[19px] font-extrabold text-[#142B49]">Response Composition</h3>
                <p className="text-sm sm:text-[15px] text-[#4D627A]">
                  Visual ratio of your correct, incorrect, and skipped questions in this session.
                </p>
                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div className="p-3 rounded-xl bg-[#E6F4ED] text-center">
                    <p className="text-xs font-bold text-[#16845D]">Correct</p>
                    <p className="text-lg font-extrabold font-mono tabular-nums text-[#16845D]">
                      {attempt.correctCount}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FDF1ED] text-center">
                    <p className="text-xs font-bold text-[#C84332]">Wrong</p>
                    <p className="text-lg font-extrabold font-mono tabular-nums text-[#C84332]">
                      {attempt.wrongCount}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF2E1] text-center">
                    <p className="text-xs font-bold text-[#9E650A]">Skipped</p>
                    <p className="text-lg font-extrabold font-mono tabular-nums text-[#9E650A]">
                      {attempt.unansweredCount}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Personalized Improvement Engine */}
          <div className="lg:col-span-5 bg-white border border-[#D2DFEE] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EAF1FA]">
                <div className="flex items-center gap-2 text-[#4169D8]">
                  <Target className="w-5 h-5" />
                  <h2 className="text-[20px] font-extrabold text-[#142B49]">Personalized Improvement Engine</h2>
                </div>
                {crossAttemptAnalytics && crossAttemptAnalytics.accuracyTrendDelta !== null && (
                  <span
                    className={`text-xs font-mono font-extrabold tabular-nums inline-flex items-center gap-1 ${
                      crossAttemptAnalytics.accuracyTrendDelta >= 0 ? 'text-[#16845D]' : 'text-[#C84332]'
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    {crossAttemptAnalytics.accuracyTrendDelta >= 0 ? '+' : ''}
                    {crossAttemptAnalytics.accuracyTrendDelta}% vs prev
                  </span>
                )}
              </div>

              {primaryWeak && primaryWeak.accuracy < 100 ? (
                <div className="space-y-4">
                  <p className="text-base text-[#1E334D] leading-relaxed">
                    {strongestSubj && strongestSubj.subjectId !== primaryWeak.subjectId ? (
                      <>
                        You are strongest in <strong className="text-[#16845D]">{strongestSubj.subjectName}</strong> ({strongestSubj.accuracy}%), while{' '}
                        <strong className="text-[#C84332]">{primaryWeak.subjectName}</strong> ({primaryWeak.accuracy}%) needs immediate revision.
                      </>
                    ) : (
                      <>
                        <strong className="text-[#C84332]">{primaryWeak.subjectName}</strong> is your top revision priority ({primaryWeak.correct} of {primaryWeak.total} correct — {primaryWeak.accuracy}%).
                      </>
                    )}
                    {primaryWeak.weakTopics.length > 0 && (
                      <> Focus first on: <strong>{primaryWeak.weakTopics.slice(0, 3).join(', ')}</strong>.</>
                    )}
                  </p>

                  {/* Time Management Diagnosis */}
                  <div className="p-4 rounded-xl bg-[#EAF1FA] border border-[#C6D8F2] flex items-start gap-2.5 text-sm sm:text-[15px] text-[#142B49]">
                    <Clock className="w-4 h-4 text-[#4169D8] shrink-0 mt-1" />
                    <p>
                      <strong>Time Pace:</strong> {avgSecPerQ}s per attempted question.{' '}
                      {avgSecPerQ > 65
                        ? 'Aim for 45–55 seconds/question to comfortably finish 100-question OSSSC/AIIMS CRE papers.'
                        : avgSecPerQ < 22 && attempt.accuracy < 65
                          ? 'You answered very quickly with avoidable errors — slow down slightly to read stem keywords.'
                          : 'Your pacing is well-balanced for full-length CBT examinations.'}
                    </p>
                  </div>

                  {/* Priority Subject Action Cards */}
                  <div className="space-y-2.5">
                    {(weakestSubjects.length > 0 ? weakestSubjects.slice(0, 3) : subjectRows.slice(0, 2)).map((s) => (
                      <div
                        key={s.subjectId}
                        className="p-3.5 rounded-xl bg-[#FDF1ED] border border-[#F0C6BA] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[15px] font-extrabold text-[#142B49]">
                            {s.subjectName} · <span className="font-mono text-[#C84332]">{s.accuracy}%</span>
                          </p>
                          <p className="text-xs text-[#6B443B] truncate mt-0.5">
                            {s.weakTopics.length > 0
                              ? `Missed: ${s.weakTopics.slice(0, 2).join(', ')}`
                              : `${s.wrong} wrong / ${s.total - s.attempted} skipped`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onPracticeSubject(s.subjectId)}
                          className="min-h-[40px] px-3.5 py-2 bg-[#142B49] hover:bg-[#0B1930] text-white text-xs font-bold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Practice Weak Topic
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* 3-Day Concrete Action Plan */}
                  <div className="p-4 rounded-xl bg-[#E6F4ED] border border-[#16845D]/35 text-[15px] text-[#142B49] space-y-1.5">
                    <p className="font-extrabold text-[#116A4A]">Recommended 3-Day Study Plan</p>
                    <p>1. Review all {wrongQuestions.length} incorrect explanations below & save tricky reference ranges.</p>
                    <p>2. Practice 20 focused questions in <strong>{primaryWeak.subjectName}</strong> tomorrow.</p>
                    <p>
                      3. {attempt.negativeMarks >= 2
                        ? `Tighten negative-marking discipline — you lost ${attempt.negativeMarks} marks to wrong guesses.`
                        : 'Take a fresh non-repeating blueprint set once your weak topics cross 75%.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-xl bg-[#E6F4ED] border border-[#16845D]/40 text-base text-[#0E4A35] font-medium">
                  Outstanding 100% accuracy on this test set! Step up to a full-length OSSSC or AIIMS CRE blueprint mock test to challenge yourself across all 12 DMLT subjects.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. TOPIC-WISE PERFORMANCE BREAKDOWN TABLE */}
        {topicRows.length > 0 && (
          <section className="bg-white border border-[#D2DFEE] rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
              <div>
                <h2 className="text-[22px] font-extrabold text-[#142B49]">Topic-Wise Performance Breakdown</h2>
                <p className="text-[15px] text-[#4D627A] mt-0.5">
                  Pinpoints exact DMLT chapters where errors occurred, sorted from weakest to strongest.
                </p>
              </div>
              <span className="text-sm font-mono font-bold text-[#4169D8]">
                {topicRows.length} chapters evaluated
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D2DFEE] text-xs font-bold text-[#4D627A] bg-[#F2F5F9]">
                    <th className="py-3 px-3 rounded-l-lg">Chapter / Topic</th>
                    <th className="py-3 px-3">Subject</th>
                    <th className="py-3 px-3 text-center">Correct</th>
                    <th className="py-3 px-3 text-center">Wrong</th>
                    <th className="py-3 px-3 text-right">Accuracy</th>
                    <th className="py-3 px-3 text-right rounded-r-lg">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAF1FA] text-[15px]">
                  {topicRows.map((row) => (
                    <tr key={`${row.subjectId}::${row.topic}`} className="hover:bg-[#EAF1FA]/50">
                      <td className="py-3.5 px-3 font-bold text-[#142B49]">{row.topic}</td>
                      <td className="py-3.5 px-3 text-[#4D627A]">{row.subjectName}</td>
                      <td className="py-3.5 px-3 text-center font-mono font-bold text-[#16845D] tabular-nums">
                        {row.correct}/{row.total}
                      </td>
                      <td className="py-3.5 px-3 text-center font-mono font-bold text-[#C84332] tabular-nums">
                        {row.wrong}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-extrabold tabular-nums">
                        <span
                          className={
                            row.accuracy < 55
                              ? 'text-[#C84332]'
                              : row.accuracy < 75
                                ? 'text-[#9E650A]'
                                : 'text-[#16845D]'
                          }
                        >
                          {row.accuracy}%
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => onPracticeSubject(row.subjectId)}
                          className="text-sm font-bold text-[#4169D8] hover:text-[#142B49] whitespace-nowrap cursor-pointer"
                        >
                          Practice →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 5. COMPLETE QUESTION-BY-QUESTION REVIEW & EXPLANATIONS */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#142B49]">
                Question-by-Question Solutions & Explanations
              </h2>
              <p className="text-[15px] text-[#4D627A] mt-0.5">
                Every incorrect answer has been auto-saved to your Wrong Answer Notebook.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1.5 bg-[#DCE7F5] rounded-xl self-start overflow-x-auto max-w-full">
              {(
                [
                  { id: 'all', label: `All (${questions.length})` },
                  { id: 'wrong', label: `Incorrect (${attempt.wrongCount})` },
                  { id: 'unanswered', label: `Skipped (${attempt.unansweredCount})` },
                  { id: 'correct', label: `Correct (${attempt.correctCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterStatus(tab.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 text-sm font-bold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    filterStatus === tab.id
                      ? 'bg-[#142B49] text-white shadow-sm'
                      : 'text-[#4D627A] hover:text-[#142B49]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            {filteredQuestions.map((q) => {
              const qNum = questions.findIndex((item) => item.id === q.id) + 1;
              const userSel = effectiveAnswers[q.id];
              const isCorrect = userSel === q.correctIndex;
              const isUnanswered = userSel === undefined;
              const isBookmarked = bookmarkedIds.has(q.id);
              const subjName = SUBJECT_MAP[q.subjectId]?.name || q.subjectId;
              const subjTheme = getSubjectTheme(q.subjectId);

              return (
                <article
                  key={q.id}
                  className="bg-white border border-[#D2DFEE] rounded-2xl overflow-hidden shadow-sm"
                >
                  {/* Header Meta Bar */}
                  <div className="px-5 sm:px-6 py-3.5 bg-[#F2F5F9] border-b border-[#DDE7F2] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
                      <span className="font-mono font-extrabold text-[#4169D8] tabular-nums">Q{qNum}</span>
                      <span aria-hidden="true" className="text-[#9BAEC4]">·</span>
                      {isUnanswered ? (
                        <span className="font-extrabold text-[#9E650A] inline-flex items-center gap-1">
                          <MinusCircle className="w-4 h-4" /> Unanswered
                        </span>
                      ) : isCorrect ? (
                        <span className="font-extrabold text-[#16845D] inline-flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Correct
                        </span>
                      ) : (
                        <span className="font-extrabold text-[#C84332] inline-flex items-center gap-1">
                          <XCircle className="w-4 h-4" /> Incorrect
                        </span>
                      )}
                      <span aria-hidden="true" className="text-[#9BAEC4]">·</span>
                      <span className={`font-bold ${subjTheme.subtleText}`}>{subjName}</span>
                      <span aria-hidden="true" className="text-[#9BAEC4]">·</span>
                      <span className="text-[#4D627A]">{q.topic}</span>
                      <span aria-hidden="true" className="text-[#9BAEC4]">·</span>
                      <span className="text-[#4D627A]">{normalizeDifficulty(q.difficulty)}</span>
                      {q.examAuthority && q.examYear && (
                        <>
                          <span aria-hidden="true" className="text-[#9BAEC4]">·</span>
                          <span className="font-mono text-[#9E650A] font-extrabold">
                            {q.examAuthority} {q.examYear}
                            {q.examDate ? ` (${q.examDate})` : ''}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(q)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                          isBookmarked
                            ? 'bg-[#FAF2E1] border-[#E5A83B] text-[#8A5A09]'
                            : 'bg-white border-[#C9D9EC] text-[#4D627A] hover:text-[#142B49]'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                        <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFlagModalQuestionId(q.id)}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#C9D9EC] bg-white text-xs font-semibold text-[#4D627A] hover:text-[#C84332] flex items-center gap-1 cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>Report</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    {/* Large Question Stem (19-22px) */}
                    <h3 className="text-[19px] sm:text-[21px] font-bold text-[#142B49] leading-[1.55]">
                      {q.questionText}
                    </h3>

                    {/* Options showing user pick & correct pick (17-19px) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {q.options.map((opt, idx) => {
                        const isRightOpt = idx === q.correctIndex;
                        const isUserWrong = userSel === idx && idx !== q.correctIndex;
                        return (
                          <div
                            key={idx}
                            className={`p-4 rounded-xl border text-[17px] sm:text-[18px] leading-snug flex items-start gap-2.5 ${
                              isRightOpt
                                ? 'bg-[#E6F4ED] border-[#16845D] text-[#0E4A35] font-bold'
                                : isUserWrong
                                  ? 'bg-[#FDF1ED] border-[#E77960] text-[#9D341F] font-bold'
                                  : 'bg-[#F2F5F9] border-[#D5E1EE] text-[#1E334D]'
                            }`}
                          >
                            <span className="font-mono font-extrabold shrink-0">{LETTERS[idx]}.</span>
                            <span className="flex-1">
                              {opt}
                              {isRightOpt && (
                                <span className="block text-xs font-extrabold text-[#16845D] mt-1">
                                  Correct Answer
                                </span>
                              )}
                              {isUserWrong && (
                                <span className="block text-xs font-extrabold text-[#C84332] mt-1">
                                  Your Selected Answer
                                </span>
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Detailed Reviewed Explanation Box (Ice Blue surface) */}
                    <div className="p-5 rounded-xl bg-[#EAF1FA] border border-[#C6D8F2] space-y-3 text-base sm:text-[17px]">
                      <div>
                        <p className="text-xs font-mono font-extrabold text-[#087F8C] mb-1">
                          DETAILED CLINICAL EXPLANATION
                        </p>
                        <p className="text-[#142B49] leading-[1.65]">{q.explanation}</p>
                      </div>

                      {q.distractorNotes && (
                        <div className="pt-2.5 border-t border-[#C6D8F2]">
                          <p className="text-xs font-mono font-extrabold text-[#4D627A] mb-1">
                            WHY OTHER OPTIONS ARE INCORRECT
                          </p>
                          <p className="text-[#354B63] text-[15px] leading-relaxed">{q.distractorNotes}</p>
                        </div>
                      )}

                      {q.examTip && (
                        <div className="pt-2.5 border-t border-[#C6D8F2]">
                          <p className="text-xs font-mono font-extrabold text-[#9E650A] mb-1">
                            GOVERNMENT EXAM MEMORY TIP
                          </p>
                          <p className="text-[#142B49] text-[15px] font-semibold leading-relaxed">{q.examTip}</p>
                        </div>
                      )}

                      <p className="text-sm text-[#4D627A] pt-2 border-t border-[#C6D8F2]">
                        Verification: {q.verificationStatus} · Syllabus: {q.syllabusRef} · Source: {q.sourceReference}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* Flag Question Modal */}
      {flagModalQuestionId && (
        <div className="fixed inset-0 z-50 bg-[#0B1930]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitFlag}
            className="bg-white max-w-md w-full rounded-2xl border border-[#C9D9EC] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-[#142B49]">
              <AlertCircle className="w-5 h-5 text-[#E5A83B]" />
              <h3 className="text-lg font-extrabold">Report Answer Key or Typo</h3>
            </div>
            <p className="text-[15px] text-[#4D627A]">
              Help keep LABEXAM PRO scientifically accurate. Describe the discrepancy or reference textbook/official key:
            </p>
            <textarea
              required
              rows={3}
              maxLength={480}
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
              placeholder="e.g., Official OSSSC answer key lists Option B, or clarify reagent concentration..."
              className="w-full p-3.5 rounded-xl border border-[#C6D6E8] text-[15px] focus:border-[#4169D8] focus:outline-none"
            />
            <div className="flex gap-2.5">
              <button
                type="submit"
                className="flex-1 min-h-[46px] bg-[#142B49] hover:bg-[#0B1930] text-white font-bold rounded-xl cursor-pointer"
              >
                Submit Report
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlagModalQuestionId(null);
                  setFlagReason('');
                }}
                className="flex-1 min-h-[46px] bg-white border border-[#C6D6E8] text-[#142B49] font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
