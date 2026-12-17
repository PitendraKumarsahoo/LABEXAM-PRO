import React from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Edit3,
  FileUp,
  Flag,
  PlusCircle,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { findSimilarQuestion } from '../data/questionBank';
import { DMLT_SUBJECTS, SUBJECT_MAP } from '../data/syllabus';
import {
  createManagedQuestion,
  deleteManagedQuestion,
  loadAllManagedQuestionsAdmin,
  loadQuestionFlagsAdmin,
  resolveQuestionFlagAdmin,
  updateManagedQuestionContent,
  updateManagedQuestionStatus,
} from '../services/firestoreService';
import {
  DIFFICULTY_LEVELS,
  type DifficultyLevel,
  type QuestionCategory,
  type QuestionFlagRecord,
  type QuestionItem,
  type VerificationStatus,
} from '../types/exam';
type ApprovalState = NonNullable<QuestionItem['approvalState']>;
import { auditQuestionBank, auditSingleQuestion } from '../utils/questionAudit';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

interface AdminPortalViewProps {
  uid: string;
  allQuestions: QuestionItem[];
  onRefreshManagedQuestions: () => Promise<void>;
}

export const AdminPortalView: React.FC<AdminPortalViewProps> = ({
  uid,
  allQuestions,
  onRefreshManagedQuestions,
}) => {
  const [tab, setTab] = React.useState<'audit' | 'add' | 'csv' | 'manage' | 'flags'>('audit');
  const [managedList, setManagedList] = React.useState<QuestionItem[]>([]);
  const [flags, setFlags] = React.useState<QuestionFlagRecord[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // Single Question Form State
  const [subjectId, setSubjectId] = React.useState('hematology');
  const [topic, setTopic] = React.useState(DMLT_SUBJECTS[0].topics[0]);
  const [subtopic, setSubtopic] = React.useState('');
  const [questionText, setQuestionText] = React.useState('');
  const [optA, setOptA] = React.useState('');
  const [optB, setOptB] = React.useState('');
  const [optC, setOptC] = React.useState('');
  const [optD, setOptD] = React.useState('');
  const [correctIndex, setCorrectIndex] = React.useState<0 | 1 | 2 | 3>(0);
  const [explanation, setExplanation] = React.useState('');
  const [distractorNotes, setDistractorNotes] = React.useState('');
  const [examTip, setExamTip] = React.useState('');
  const [difficulty, setDifficulty] = React.useState<DifficultyLevel>('Government Exam Level');
  const [category, setCategory] = React.useState<QuestionCategory>('verified_pyq');
  const [verificationStatus, setVerificationStatus] =
    React.useState<VerificationStatus>('Official Paper Verified');
  const [examAuthority, setExamAuthority] = React.useState('OSSSC');
  const [recruitmentPost, setRecruitmentPost] = React.useState('Laboratory Technician');
  const [examYear, setExamYear] = React.useState('2021');
  const [examDate, setExamDate] = React.useState('06 Feb 2022');
  const [originalQuestionNo, setOriginalQuestionNo] = React.useState('');
  const [sourceReference, setSourceReference] = React.useState('');
  const [sourceUrl, setSourceUrl] = React.useState('https://www.osssc.gov.in/');

  // Bulk CSV Import State
  const [csvText, setCsvText] = React.useState('');
  const [csvImportCount, setCsvImportCount] = React.useState<number | null>(null);

  // Inline Edit & Correction Tracking Modal State
  const [editingQuestion, setEditingQuestion] = React.useState<QuestionItem | null>(null);
  const [editDraft, setEditDraft] = React.useState<{
    questionText: string;
    optA: string;
    optB: string;
    optC: string;
    optD: string;
    correctIndex: 0 | 1 | 2 | 3;
    difficulty: DifficultyLevel;
    explanation: string;
    distractorNotes: string;
    examTip: string;
    verificationStatus: VerificationStatus;
    approvalState: ApprovalState;
    correctionNote: string;
  } | null>(null);

  const bankAudit = React.useMemo(() => auditQuestionBank(allQuestions), [allQuestions]);

  const duplicateWarning = React.useMemo(
    () => findSimilarQuestion(questionText, allQuestions),
    [questionText, allQuestions],
  );

  // Live single-question quality check as admin types
  const draftQualityIssues = React.useMemo(() => {
    if (!questionText.trim() || !optA.trim() || !optB.trim() || !optC.trim() || !optD.trim()) {
      return [];
    }
    const preview: QuestionItem = {
      id: 'draft_preview',
      subjectId,
      topic: topic || 'General',
      subtopic: subtopic || undefined,
      syllabusRef: SUBJECT_MAP[subjectId]?.odishaPaperRef || 'DMLT Syllabus',
      questionText: questionText.trim(),
      options: [optA.trim(), optB.trim(), optC.trim(), optD.trim()],
      correctIndex,
      explanation: explanation.trim(),
      distractorNotes: distractorNotes.trim(),
      examTip: examTip.trim(),
      difficulty,
      category,
      verificationStatus,
      examAuthority: examAuthority.trim() || undefined,
      examYear: examYear ? Number(examYear) : undefined,
      sourceReference: sourceReference.trim() || 'Draft',
    };
    return auditSingleQuestion(preview);
  }, [
    subjectId,
    topic,
    subtopic,
    questionText,
    optA,
    optB,
    optC,
    optD,
    correctIndex,
    explanation,
    distractorNotes,
    examTip,
    difficulty,
    category,
    verificationStatus,
    examAuthority,
    examYear,
    sourceReference,
  ]);

  const fetchAdminData = React.useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const [qs, fl] = await Promise.all([
        loadAllManagedQuestionsAdmin(),
        loadQuestionFlagsAdmin(),
      ]);
      setManagedList(qs);
      setFlags(fl);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load admin records.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleSubjectChange = (newSubj: string) => {
    setSubjectId(newSubj);
    const topics = SUBJECT_MAP[newSubj]?.topics || [];
    setTopic(topics[0] || '');
  };

  const openEditModal = (q: QuestionItem) => {
    setEditingQuestion(q);
    setEditDraft({
      questionText: q.questionText,
      optA: q.options[0] || '',
      optB: q.options[1] || '',
      optC: q.options[2] || '',
      optD: q.options[3] || '',
      correctIndex: q.correctIndex,
      difficulty: q.difficulty,
      explanation: q.explanation,
      distractorNotes: q.distractorNotes || '',
      examTip: q.examTip || '',
      verificationStatus: q.verificationStatus,
      approvalState: q.approvalState || 'approved',
      correctionNote: q.correctionNote || '',
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion || !editDraft) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      await updateManagedQuestionContent(editingQuestion.id, {
        questionText: editDraft.questionText.trim(),
        options: [
          editDraft.optA.trim(),
          editDraft.optB.trim(),
          editDraft.optC.trim(),
          editDraft.optD.trim(),
        ],
        correctIndex: editDraft.correctIndex,
        difficulty: editDraft.difficulty,
        explanation: editDraft.explanation.trim(),
        distractorNotes: editDraft.distractorNotes.trim(),
        examTip: editDraft.examTip.trim(),
        verificationStatus: editDraft.verificationStatus,
        approvalState: editDraft.approvalState,
        correctionNote: editDraft.correctionNote.trim() || undefined,
      });
      setEditingQuestion(null);
      setEditDraft(null);
      setStatusMessage('Question updated and correction note saved to Firestore.');
      await fetchAdminData();
      await onRefreshManagedQuestions();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save edits.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (
      !questionText.trim() ||
      !optA.trim() ||
      !optB.trim() ||
      !optC.trim() ||
      !optD.trim() ||
      !explanation.trim()
    ) {
      setErrorMessage('Please fill in the question text, all four options, and explanation.');
      return;
    }

    if (category === 'verified_pyq' && (!sourceReference.trim() || !examAuthority.trim())) {
      setErrorMessage(
        'Strict Authenticity Rule: Verified PYQs require an exam authority and traceable source reference.',
      );
      return;
    }

    setLoading(true);
    try {
      await createManagedQuestion(uid, {
        subjectId,
        topic: topic || 'General',
        subtopic: subtopic.trim() || undefined,
        syllabusRef: SUBJECT_MAP[subjectId]?.odishaPaperRef || 'DMLT Syllabus',
        questionText: questionText.trim(),
        options: [optA.trim(), optB.trim(), optC.trim(), optD.trim()],
        correctIndex,
        explanation: explanation.trim(),
        distractorNotes: distractorNotes.trim(),
        examTip: examTip.trim(),
        difficulty,
        category,
        verificationStatus,
        approvalState: verificationStatus === 'Pending Admin Review' ? 'pending' : 'approved',
        examAuthority: examAuthority.trim() || undefined,
        recruitmentPost: recruitmentPost.trim() || undefined,
        examYear: examYear ? Number(examYear) : undefined,
        examDate: examDate.trim() || undefined,
        originalQuestionNo: originalQuestionNo.trim() || undefined,
        sourceReference: sourceReference.trim() || 'Admin Verified Entry',
        sourceUrl: sourceUrl.trim() || undefined,
      });

      setQuestionText('');
      setSubtopic('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setExplanation('');
      setDistractorNotes('');
      setExamTip('');
      setOriginalQuestionNo('');
      setStatusMessage('Question saved to Firestore and synced to the live exam bank.');
      await fetchAdminData();
      await onRefreshManagedQuestions();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save question.');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkImport = async () => {
    setErrorMessage(null);
    setCsvImportCount(null);
    const lines = csvText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith('#'));

    if (lines.length === 0) {
      setErrorMessage('Paste pipe-separated (|) rows first using the template format shown.');
      return;
    }

    setLoading(true);
    let imported = 0;
    try {
      for (const line of lines.slice(0, 25)) {
        const parts = line.split('|').map((p) => p.trim());
        if (parts.length < 9) continue;
        const [
          sId,
          top,
          qText,
          a,
          b,
          c,
          d,
          corrRaw,
          exp,
          board = 'OSSSC',
          yrRaw = '2021',
          src = 'Admin Bulk Import — Pending Review',
        ] = parts;
        const validSubj = SUBJECT_MAP[sId] ? sId : 'hematology';
        const corr = Math.min(3, Math.max(0, Number(corrRaw) || 0)) as 0 | 1 | 2 | 3;

        await createManagedQuestion(uid, {
          subjectId: validSubj,
          topic: top || 'General',
          syllabusRef: SUBJECT_MAP[validSubj]?.odishaPaperRef || 'DMLT Syllabus',
          questionText: qText,
          options: [a, b, c, d],
          correctIndex: corr,
          explanation: exp,
          distractorNotes: '',
          examTip: '',
          difficulty: 'Government Exam Level',
          category: 'verified_pyq',
          verificationStatus: 'Pending Admin Review',
          approvalState: 'pending',
          examAuthority: board,
          examYear: Number(yrRaw) || undefined,
          sourceReference: src,
        });
        imported++;
      }
      setCsvImportCount(imported);
      setCsvText('');
      await fetchAdminData();
      await onRefreshManagedQuestions();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Bulk import failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-28 md:pb-16">
      {/* Full-bleed Deep Navy to Royal Blue Admin Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B1930] via-[#142B49] to-[#264B96] text-white lab-hero-grid">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-0 w-72 h-72 rounded-full bg-[#087F8C]/25 blur-3xl"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-[#7CE4EE] text-sm font-bold mb-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Authenticated Administrator Console</span>
            </div>
            <h1 className="text-[28px] sm:text-[36px] font-extrabold text-white leading-tight">
              Question Quality Audit & PYQ Verification Portal
            </h1>
            <p className="text-base text-[#CBDDF4] mt-1.5 max-w-3xl">
              Monitor A/B/C/D answer balance, detect longest-option bias or duplicates, add verified papers, and edit managed questions with correction tracking.
            </p>
          </div>

          {/* Admin Tabs */}
          <div className="flex items-center gap-1.5 p-1.5 bg-[#0B1930]/60 border border-white/15 rounded-xl self-start overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setTab('audit')}
              className={`min-h-[42px] px-4 py-2 text-[15px] font-bold rounded-lg whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                tab === 'audit'
                  ? 'bg-white text-[#142B49] shadow-sm'
                  : 'text-[#C8DBF2] hover:text-white hover:bg-white/10'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Quality Audit ({bankAudit.qualityScore}/100)</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('add')}
              className={`min-h-[42px] px-4 py-2 text-[15px] font-bold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'add'
                  ? 'bg-white text-[#142B49] shadow-sm'
                  : 'text-[#C8DBF2] hover:text-white hover:bg-white/10'
              }`}
            >
              Add Question
            </button>
            <button
              type="button"
              onClick={() => setTab('csv')}
              className={`min-h-[42px] px-4 py-2 text-[15px] font-bold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'csv'
                  ? 'bg-white text-[#142B49] shadow-sm'
                  : 'text-[#C8DBF2] hover:text-white hover:bg-white/10'
              }`}
            >
              Bulk Import
            </button>
            <button
              type="button"
              onClick={() => setTab('manage')}
              className={`min-h-[42px] px-4 py-2 text-[15px] font-bold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'manage'
                  ? 'bg-white text-[#142B49] shadow-sm'
                  : 'text-[#C8DBF2] hover:text-white hover:bg-white/10'
              }`}
            >
              Managed Queue ({managedList.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('flags')}
              className={`min-h-[42px] px-4 py-2 text-[15px] font-bold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'flags'
                  ? 'bg-white text-[#142B49] shadow-sm'
                  : 'text-[#C8DBF2] hover:text-white hover:bg-white/10'
              }`}
            >
              Student Flags ({flags.filter((f) => f.status === 'open').length})
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
        {statusMessage && (
          <div className="p-4 rounded-xl bg-[#E6F4ED] border border-[#16845D]/40 text-[15px] font-bold text-[#0E513A]">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-[#FDF2EE] border border-[#E77960] text-[15px] font-bold text-[#9A341F]">
            {errorMessage}
          </div>
        )}

        {/* TAB 0: QUESTION-QUALITY AUDIT DASHBOARD */}
        {tab === 'audit' && (
          <div className="space-y-6">
            {/* Top KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-gradient-to-br from-[#0B1930] to-[#1D3E78] text-white rounded-2xl p-5 shadow-sm">
                <p className="text-xs font-mono font-bold text-[#7CE4EE]">COMPOSITE QUALITY</p>
                <p className="text-3xl font-extrabold font-mono tabular-nums mt-1">
                  {bankAudit.qualityScore}
                  <span className="text-base font-medium text-white/70">/100</span>
                </p>
                <p className="text-xs text-[#C7D9F2] mt-1">{bankAudit.totalQuestions} live questions</p>
              </div>

              <div className="bg-[#E6F4ED] border border-[#BEE3CE] rounded-2xl p-5">
                <p className="text-xs font-bold text-[#126B4B]">Max Deviation (vs 25%)</p>
                <p
                  className={`text-2xl font-extrabold font-mono tabular-nums mt-1 ${
                    bankAudit.answerDistribution.maxDeviationPct <= 6 ? 'text-[#16845D]' : 'text-[#C44530]'
                  }`}
                >
                  ±{bankAudit.answerDistribution.maxDeviationPct}%
                </p>
                <p className="text-xs text-[#2C5B49] mt-1">
                  Max consecutive: {bankAudit.answerDistribution.maxConsecutiveSame}
                </p>
              </div>

              <div className="bg-[#EAF1FA] border border-[#C8DAEE] rounded-2xl p-5">
                <p className="text-xs font-bold text-[#2F4E75]">Longest-Option Rate</p>
                <p
                  className={`text-2xl font-extrabold font-mono tabular-nums mt-1 ${
                    bankAudit.longestOptionStats.strictLongestPct <= 35 ? 'text-[#4169D8]' : 'text-[#C44530]'
                  }`}
                >
                  {bankAudit.longestOptionStats.strictLongestPct}%
                </p>
                <p className="text-xs text-[#3C587A] mt-1">
                  Ratio outliers: {bankAudit.longestOptionStats.ratioOutlierCount}
                </p>
              </div>

              <div className="bg-[#EEEAF9] border border-[#D4CAEE] rounded-2xl p-5">
                <p className="text-xs font-bold text-[#4C3985]">Critical / Warnings</p>
                <p
                  className={`text-2xl font-extrabold font-mono tabular-nums mt-1 ${
                    bankAudit.criticalCount === 0 ? 'text-[#16845D]' : 'text-[#C44530]'
                  }`}
                >
                  {bankAudit.criticalCount} / {bankAudit.warningCount}
                </p>
                <p className="text-xs text-[#54477A] mt-1">Missing keys / PYQ flags</p>
              </div>

              <div className="bg-[#F5F1E9] border border-[#E5D7BE] rounded-2xl p-5">
                <p className="text-xs font-bold text-[#8A5D12]">Potential Duplicates</p>
                <p
                  className={`text-2xl font-extrabold font-mono tabular-nums mt-1 ${
                    bankAudit.duplicatePairs.length === 0 ? 'text-[#16845D]' : 'text-[#B87E14]'
                  }`}
                >
                  {bankAudit.duplicatePairs.length}
                </p>
                <p className="text-xs text-[#6B5430] mt-1">≥58% token similarity</p>
              </div>
            </div>

            {/* Distribution Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* A/B/C/D Balance Monitor */}
              <div className="bg-white border border-[#D4E2F1] shadow-[0_8px_24px_rgba(11,25,48,0.05)] rounded-2xl p-6 space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#142B49]">A / B / C / D Answer Distribution</h2>
                  <p className="text-sm text-[#526579] mt-0.5">
                    Target is ~25% per option letter across the canonical question bank (plus live balanced shuffling per mock).
                  </p>
                </div>
                <div className="space-y-3.5">
                  {LETTERS.map((letter, idx) => {
                    const count = bankAudit.answerDistribution.counts[idx];
                    const pct = bankAudit.answerDistribution.percentages[idx];
                    const healthy = Math.abs(pct - 25) <= 8;
                    const barColors = ['bg-[#087F8C]', 'bg-[#4169D8]', 'bg-[#16845D]', 'bg-[#E5A83B]'];
                    return (
                      <div key={letter} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[15px]">
                          <span className="font-bold text-[#142B49]">Option {letter}</span>
                          <span className="font-mono font-bold tabular-nums text-[#172B40]">
                            {count} Qs ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-3 bg-[#EAF1FA] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${healthy ? barColors[idx % barColors.length] : 'bg-[#E77960]'}`}
                            style={{ width: `${Math.min(100, pct * 2)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 6-Tier Difficulty Distribution */}
              <div className="bg-white border border-[#D4E2F1] shadow-[0_8px_24px_rgba(11,25,48,0.05)] rounded-2xl p-6 space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#142B49]">6-Tier Difficulty Distribution</h2>
                  <p className="text-sm text-[#526579] mt-0.5">
                    Spread across Beginner, Easy, Moderate, Difficult, Advanced, and Government Exam Level.
                  </p>
                </div>
                <div className="space-y-3">
                  {DIFFICULTY_LEVELS.map((lvl, idx) => {
                    const count = bankAudit.difficultyBreakdown[lvl] || 0;
                    const pct =
                      bankAudit.totalQuestions > 0
                        ? Math.round((count / bankAudit.totalQuestions) * 100)
                        : 0;
                    const tierColors = [
                      'bg-[#16845D]',
                      'bg-[#087F8C]',
                      'bg-[#4169D8]',
                      'bg-[#E5A83B]',
                      'bg-[#E77960]',
                      'bg-[#142B49]',
                    ];
                    return (
                      <div key={lvl} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold text-[#172B40]">{lvl}</span>
                          <span className="font-mono font-bold tabular-nums text-[#142B49]">
                            {count} Qs ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-[#EAF1FA] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${tierColors[idx % tierColors.length]}`}
                            style={{ width: `${Math.min(100, Math.max(2, pct * 2.5))}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Audit Findings & Duplicate Pairs */}
            <div className="bg-white border border-[#D4E2F1] shadow-[0_8px_24px_rgba(11,25,48,0.05)] rounded-2xl p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#142B49]">Quality Findings & Bias Flags</h2>

              {bankAudit.issues.length === 0 && bankAudit.duplicatePairs.length === 0 ? (
                <div className="p-5 rounded-xl bg-[#E6F4ED] border border-[#16845D]/40 flex items-center gap-3 text-[#0E513A]">
                  <CheckCircle2 className="w-6 h-6 shrink-0 text-[#16845D]" />
                  <div>
                    <p className="font-bold text-base">
                      Zero critical issues, zero longest-option outliers, and zero duplicate questions detected.
                    </p>
                    <p className="text-sm mt-0.5">
                      All {bankAudit.totalQuestions} live DMLT questions pass answer-key balance, option-length parity, and explanation completeness checks.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {bankAudit.duplicatePairs.map((pair) => (
                    <div
                      key={`${pair.q1Id}-${pair.q2Id}`}
                      className="p-4 rounded-xl bg-[#F5F1E9] border border-[#E5A83B] text-sm text-[#172B40]"
                    >
                      <p className="font-bold text-[#8E5F0E]">
                        Potential Duplicate ({pair.similarityPct}% overlap) · {pair.q1Id} & {pair.q2Id}
                      </p>
                      <p className="mt-1">{pair.preview}…</p>
                    </div>
                  ))}
                  {bankAudit.issues.slice(0, 25).map((iss, idx) => (
                    <div
                      key={`${iss.questionId}-${iss.code}-${idx}`}
                      className={`p-4 rounded-xl border text-sm ${
                        iss.severity === 'critical'
                          ? 'bg-[#FDF2EE] border-[#E77960] text-[#9A341F]'
                          : 'bg-[#F5F1E9] border-[#E5A83B] text-[#172B40]'
                      }`}
                    >
                      <p className="font-bold">
                        [{iss.severity.toUpperCase()}] {iss.questionId} · {iss.code}
                      </p>
                      <p className="mt-0.5">{iss.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      {/* TAB 1: ADD SINGLE VERIFIED QUESTION */}
      {tab === 'add' && (
        <form
          onSubmit={handleCreateQuestion}
          className="bg-white border border-[#DCE5EC] rounded-2xl p-6 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1.5">DMLT Subject</label>
              <select
                value={subjectId}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#C9D6E0] bg-white text-sm"
              >
                {DMLT_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}. {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1.5">Topic</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#C9D6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1.5">Subtopic (Optional)</label>
              <input
                type="text"
                value={subtopic}
                onChange={(e) => setSubtopic(e.target.value)}
                placeholder="e.g., Citrate Tube Ratio"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#C9D6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1.5">Question Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as QuestionCategory)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#C9D6E0] bg-white text-sm"
              >
                <option value="verified_pyq">Verified Previous Year Question</option>
                <option value="practice_exam_level">Original Exam-Level Practice</option>
                <option value="frequently_tested">Frequently Tested Trend</option>
                <option value="practical_viva">Practical Viva MCQ</option>
              </select>
            </div>
          </div>

          {/* Question Text + Live Duplicate Similarity Warning */}
          <div>
            <label className="block text-xs font-bold text-[#526579] mb-1.5">Question Text</label>
            <textarea
              required
              rows={3}
              maxLength={1200}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Enter exact question stem..."
              className="w-full p-3.5 rounded-xl border border-[#C9D6E0] text-[15px] focus:border-[#087F8C] focus:outline-none"
            />
            {duplicateWarning && (
              <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-[#D9A441] text-xs text-[#172B40] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D9A441]" />
                <div>
                  <strong>Possible Duplicate Detected ({duplicateWarning.similarity}% word overlap):</strong>{' '}
                  “{duplicateWarning.match.questionText.slice(0, 140)}…”
                </div>
              </div>
            )}
          </div>

          {/* Four Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'Option A', val: optA, set: setOptA },
              { label: 'Option B', val: optB, set: setOptB },
              { label: 'Option C', val: optC, set: setOptC },
              { label: 'Option D', val: optD, set: setOptD },
            ].map((o) => (
              <div key={o.label}>
                <label className="block text-xs font-bold text-[#526579] mb-1">
                  {o.label}{' '}
                  <span className="font-mono font-normal">({o.val.trim().length} chars)</span>
                </label>
                <input
                  required
                  type="text"
                  maxLength={380}
                  value={o.val}
                  onChange={(e) => o.set(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#C9D6E0] text-sm"
                />
              </div>
            ))}
          </div>

          {/* Live Quality Guardrail Feedback */}
          {draftQualityIssues.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-50 border border-[#D9A441]/60 space-y-1 text-sm text-[#172B40]">
              <p className="font-bold text-[#8E6514] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Live Question-Quality Audit Notice</span>
              </p>
              {draftQualityIssues.map((iss, i) => (
                <p key={i} className="text-xs">
                  • [{iss.code}] {iss.message}
                </p>
              ))}
            </div>
          )}

          {/* Correct Option, 6-Tier Difficulty, Verification Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1.5">Correct Option</label>
              <select
                value={correctIndex}
                onChange={(e) => setCorrectIndex(Number(e.target.value) as 0 | 1 | 2 | 3)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#C9D6E0] bg-white text-sm font-bold"
              >
                <option value={0}>Option A</option>
                <option value={1}>Option B</option>
                <option value={2}>Option C</option>
                <option value={3}>Option D</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1.5">Difficulty (6 Tiers)</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#C9D6E0] bg-white text-sm"
              >
                {DIFFICULTY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1.5">Verification Status</label>
              <select
                value={verificationStatus}
                onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#C9D6E0] bg-white text-sm"
              >
                <option value="Official Paper Verified">Official Paper Verified</option>
                <option value="Official Answer Key Verified">Official Answer Key Verified</option>
                <option value="Reconstructed PYQ — Verified Concept">Reconstructed PYQ — Verified Concept</option>
                <option value="Original Practice Question">Original Practice Question</option>
                <option value="Pending Admin Review">Pending Admin Review</option>
              </select>
            </div>
          </div>

          {/* PYQ Traceability Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#EDF2F6]">
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1">Exam Board</label>
              <input
                type="text"
                value={examAuthority}
                onChange={(e) => setExamAuthority(e.target.value)}
                placeholder="OSSSC / AIIMS CRE"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#C9D6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1">Exam Year</label>
              <input
                type="number"
                value={examYear}
                onChange={(e) => setExamYear(e.target.value)}
                placeholder="2021"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#C9D6E0] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1">Exam Date (Optional)</label>
              <input
                type="text"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                placeholder="06 Feb 2022"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#C9D6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1">Original Q. No.</label>
              <input
                type="text"
                value={originalQuestionNo}
                onChange={(e) => setOriginalQuestionNo(e.target.value)}
                placeholder="Set A · Q42"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#C9D6E0] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1">Source Document / Answer Key Citation</label>
              <input
                type="text"
                value={sourceReference}
                onChange={(e) => setSourceReference(e.target.value)}
                placeholder="e.g., OSSSC Official Answer Key Notice IIE-07-2022-10-AK-LT"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#C9D6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1">Official Source URL (Optional)</label>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://www.osssc.gov.in/..."
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#C9D6E0] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#526579] mb-1">Detailed Scientific Explanation</label>
            <textarea
              required
              rows={3}
              maxLength={1900}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Explain clearly why the correct option is right..."
              className="w-full p-3 rounded-xl border border-[#C9D6E0] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1">Why Other Options Are Wrong (Optional)</label>
              <input
                type="text"
                value={distractorNotes}
                onChange={(e) => setDistractorNotes(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#C9D6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1">Exam Tip / Memory Hook (Optional)</label>
              <input
                type="text"
                value={examTip}
                onChange={(e) => setExamTip(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#C9D6E0] text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="min-h-[48px] px-6 py-3 bg-[#087F8C] hover:bg-[#066974] disabled:opacity-50 text-white font-bold text-base rounded-xl inline-flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{loading ? 'Saving...' : 'Save & Publish Question'}</span>
          </button>
        </form>
      )}

      {/* TAB 2: BULK STRUCTURED PAPER IMPORT */}
      {tab === 'csv' && (
        <div className="bg-white border border-[#DCE5EC] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#142B45]">
            <FileUp className="w-5 h-5 text-[#087F8C]" />
            <h2 className="text-xl font-bold">Bulk Structured PYQ Importer (Mandatory Review Workflow)</h2>
          </div>
          <p className="text-[15px] text-[#526579]">
            Paste one question per line separated by <code className="font-mono bg-[#F4F7F9] px-1.5 py-0.5 rounded">|</code>. Imported items enter as <strong>Pending Admin Review</strong> so you can verify answers against official keys before publishing.
          </p>
          <div className="p-3.5 rounded-xl bg-[#F4F7F9] border border-[#DCE5EC] font-mono text-xs text-[#172B40] overflow-x-auto">
            subjectId | topic | questionText | optA | optB | optC | optD | correctIndex(0-3) | explanation | board | year | sourceRef
          </div>
          <textarea
            rows={7}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="hematology|Anticoagulants|Which vial cap is used for PT/INR?|Lavender|Light Blue|Grey|Red|1|3.2% sodium citrate in 9:1 ratio uses light blue cap.|OSSSC|2021|Official Key Notice"
            className="w-full p-3.5 rounded-xl border border-[#C9D6E0] font-mono text-xs focus:border-[#087F8C] focus:outline-none"
          />
          {csvImportCount !== null && (
            <p className="text-sm font-bold text-[#15966B]">
              Imported {csvImportCount} questions into the Managed Queue for verification.
            </p>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={handleBulkImport}
            className="min-h-[48px] px-5 py-2.5 bg-[#142B45] hover:bg-[#0B1930] text-white font-bold text-[15px] rounded-xl cursor-pointer"
          >
            Import to Review Queue
          </button>
        </div>
      )}

      {/* TAB 3: MANAGED QUESTIONS QUEUE WITH INLINE EDIT & CORRECTION TRACKING */}
      {tab === 'manage' && (
        <div className="space-y-4">
          {managedList.length === 0 ? (
            <div className="bg-white border border-[#DCE5EC] rounded-2xl p-10 text-center text-[15px] text-[#526579]">
              No custom admin-uploaded questions in Firestore yet. Add a verified PYQ above to expand your live bank beyond the built-in {allQuestions.length} audited DMLT questions.
            </div>
          ) : (
            managedList.map((q) => (
              <div
                key={q.id}
                className="bg-white border border-[#DCE5EC] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-mono text-[#526579]">
                    {q.approvalState?.toUpperCase()} · {q.verificationStatus} · Key: {LETTERS[q.correctIndex]} ·{' '}
                    {q.examAuthority || 'Practice'} {q.examYear || ''}
                  </p>
                  <p className="text-base font-bold text-[#142B45]">{q.questionText}</p>
                  <p className="text-xs text-[#526579]">Source: {q.sourceReference}</p>
                  {q.correctionNote && (
                    <p className="text-xs font-semibold text-[#087F8C]">
                      Correction Log: {q.correctionNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(q)}
                    className="min-h-[38px] px-3 py-1.5 bg-[#F4F7F9] hover:bg-[#E7EFF4] border border-[#C9D6E0] text-[#142B45] text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit / Correct</span>
                  </button>
                  {q.approvalState !== 'approved' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateManagedQuestionStatus(q.id, 'approved', 'Official Paper Verified');
                        await fetchAdminData();
                        await onRefreshManagedQuestions();
                      }}
                      className="min-h-[38px] px-3 py-1.5 bg-[#15966B] hover:bg-[#107855] text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}
                  {q.approvalState !== 'rejected' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateManagedQuestionStatus(q.id, 'rejected', 'Pending Admin Review');
                        await fetchAdminData();
                        await onRefreshManagedQuestions();
                      }}
                      className="min-h-[38px] px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-[#8E6514] text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Hold</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteManagedQuestion(q.id);
                      await fetchAdminData();
                      await onRefreshManagedQuestions();
                    }}
                    className="min-h-[38px] px-3 py-1.5 bg-red-50 hover:bg-red-100 text-[#D94C4C] text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: STUDENT FLAGS */}
      {tab === 'flags' && (
        <div className="space-y-4">
          {flags.length === 0 ? (
            <div className="bg-white border border-[#DCE5EC] rounded-2xl p-10 text-center text-[15px] text-[#526579]">
              No student-reported question flags yet.
            </div>
          ) : (
            flags.map((f) => (
              <div
                key={f.id}
                className="bg-white border border-[#DCE5EC] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#526579] flex items-center gap-1.5">
                    <Flag className="w-3.5 h-3.5 text-[#D9A441]" />
                    <span>Question ID: {f.questionId} · Status: {f.status}</span>
                  </p>
                  <p className="text-[15px] font-semibold text-[#142B45]">{f.reason}</p>
                </div>
                {f.status !== 'resolved' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await resolveQuestionFlagAdmin(f.id, 'resolved');
                      await fetchAdminData();
                    }}
                    className="min-h-[42px] px-4 py-2 bg-[#087F8C] text-white text-sm font-bold rounded-xl shrink-0 cursor-pointer"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* INLINE QUESTION EDIT & CORRECTION MODAL */}
      {editingQuestion && editDraft && (
        <div className="fixed inset-0 z-50 bg-[#0B1930]/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white max-w-2xl w-full rounded-2xl border border-[#DCE5EC] max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EDF2F6]">
              <div>
                <p className="text-xs font-mono font-bold text-[#087F8C]">
                  EDIT & CORRECTION TRACKING · {editingQuestion.id}
                </p>
                <h3 className="text-xl font-bold text-[#142B45]">Update Managed Question</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingQuestion(null);
                  setEditDraft(null);
                }}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#F4F7F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1">Question Stem</label>
              <textarea
                required
                rows={3}
                value={editDraft.questionText}
                onChange={(e) => setEditDraft({ ...editDraft, questionText: e.target.value })}
                className="w-full p-3 rounded-xl border border-[#C9D6E0] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['optA', 'optB', 'optC', 'optD'] as const).map((field, i) => (
                <div key={field}>
                  <label className="block text-xs font-bold text-[#526579] mb-1">
                    Option {LETTERS[i]}
                  </label>
                  <input
                    required
                    type="text"
                    value={editDraft[field]}
                    onChange={(e) => setEditDraft({ ...editDraft, [field]: e.target.value })}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#C9D6E0] text-sm"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#526579] mb-1">Correct Option</label>
                <select
                  value={editDraft.correctIndex}
                  onChange={(e) =>
                    setEditDraft({
                      ...editDraft,
                      correctIndex: Number(e.target.value) as 0 | 1 | 2 | 3,
                    })
                  }
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[#C9D6E0] bg-white text-sm font-bold"
                >
                  <option value={0}>Option A</option>
                  <option value={1}>Option B</option>
                  <option value={2}>Option C</option>
                  <option value={3}>Option D</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#526579] mb-1">Difficulty</label>
                <select
                  value={editDraft.difficulty}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, difficulty: e.target.value as DifficultyLevel })
                  }
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[#C9D6E0] bg-white text-sm"
                >
                  {DIFFICULTY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#526579] mb-1">Approval State</label>
                <select
                  value={editDraft.approvalState}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, approvalState: e.target.value as ApprovalState })
                  }
                  className="w-full min-h-[40px] px-3 rounded-xl border border-[#C9D6E0] bg-white text-sm"
                >
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected / Held</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#526579] mb-1">Explanation</label>
              <textarea
                required
                rows={3}
                value={editDraft.explanation}
                onChange={(e) => setEditDraft({ ...editDraft, explanation: e.target.value })}
                className="w-full p-3 rounded-xl border border-[#C9D6E0] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#087F8C] mb-1">
                Correction Tracking Note (Why was this question edited?)
              </label>
              <input
                type="text"
                maxLength={480}
                value={editDraft.correctionNote}
                onChange={(e) => setEditDraft({ ...editDraft, correctionNote: e.target.value })}
                placeholder="e.g., Balanced distractor lengths & verified official OSSSC 2021 key"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#087F8C]/50 text-sm"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 min-h-[46px] bg-[#087F8C] hover:bg-[#066974] text-white font-bold rounded-xl cursor-pointer"
              >
                {loading ? 'Saving...' : 'Save Corrections'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingQuestion(null);
                  setEditDraft(null);
                }}
                className="min-h-[46px] px-5 bg-white border border-[#C9D6E0] text-[#142B45] font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
      </div>
    </div>
  );
};
