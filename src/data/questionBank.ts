import { QUESTIONS_PART_1 } from './questionsPart1';
import { QUESTIONS_PART_2 } from './questionsPart2';
import { SUBJECT_MAP } from './syllabus';
import type {
  ActiveTestSession,
  DifficultyLevel,
  ExaminationBlueprint,
  QuestionCategory,
  QuestionItem,
  SubjectPerformance,
  TestAttemptRecord,
  TestMode,
  TopicPerformance,
} from '../types/exam';

export const BUILTIN_QUESTIONS: QuestionItem[] = [...QUESTIONS_PART_1, ...QUESTIONS_PART_2];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Returns true if a question represents a verbatim official board paper whose
 * original option sequence must remain intact.
 */
export function isVerbatimOfficialPyq(q: QuestionItem): boolean {
  return (
    Boolean(q.preserveOptionOrder) ||
    q.verificationStatus === 'Official Paper Verified' ||
    q.verificationStatus === 'Official Answer Key Verified'
  );
}

/**
 * Statistically balanced, scientifically safe option shuffler:
 * - Preserves exact original option order for verbatim Official PYQ papers.
 * - For all other questions, distributes correct answers evenly across A, B, C, D
 *   (e.g., ~25 each for 100 Qs, ~12-13 each for 50 Qs) while randomizing distractor positions.
 * - Prevents >2 consecutive identical correct option letters wherever possible.
 * - Moves options and updates `correctIndex` atomically, recording `originalOptionOrder`
 *   so saved answers can always map back cleanly to canonical indices.
 */
export function balanceAndShuffleOptions(questions: QuestionItem[]): QuestionItem[] {
  if (questions.length === 0) return [];

  const total = questions.length;
  const counts = [0, 0, 0, 0];

  // Pre-count fixed official PYQs so remaining slots balance around them
  for (const q of questions) {
    if (isVerbatimOfficialPyq(q)) {
      counts[q.correctIndex] += 1;
    }
  }

  const targetPerSlot = total / 4;
  const result: QuestionItem[] = [];
  let prev1 = -1;
  let prev2 = -1;

  for (const q of questions) {
    if (isVerbatimOfficialPyq(q)) {
      const fixed: QuestionItem = {
        ...q,
        originalOptionOrder: [0, 1, 2, 3],
      };
      result.push(fixed);
      prev2 = prev1;
      prev1 = fixed.correctIndex;
      continue;
    }

    // Score each candidate letter (0..3): prefer underrepresented slots and avoid 3-in-a-row streaks
    const allSlots: Array<0 | 1 | 2 | 3> = [0, 1, 2, 3];
    const nonStreakSlots = allSlots.filter((slot) => !(slot === prev1 && slot === prev2));
    const candidatePool = nonStreakSlots.length > 0 ? nonStreakSlots : allSlots;

    // Pick among the least-used slots (with small random tie-breaking so order isn't robotic)
    const minCount = Math.min(...candidatePool.map((s) => counts[s]));
    const underTarget = candidatePool.filter(
      (s) => counts[s] <= minCount + (counts[s] < targetPerSlot ? 0 : 1),
    );
    const chosenTargetIdx = underTarget[Math.floor(Math.random() * underTarget.length)];

    // Build canonical->display permutation
    const distractorCanonicalIndices = shuffleArray(
      ([0, 1, 2, 3] as const).filter((idx) => idx !== q.correctIndex),
    );

    const order: [number, number, number, number] = [0, 0, 0, 0];
    let dPtr = 0;
    for (let pos = 0; pos < 4; pos++) {
      if (pos === chosenTargetIdx) {
        order[pos] = q.correctIndex;
      } else {
        order[pos] = distractorCanonicalIndices[dPtr++];
      }
    }

    const newOptions: [string, string, string, string] = [
      q.options[order[0]],
      q.options[order[1]],
      q.options[order[2]],
      q.options[order[3]],
    ];

    counts[chosenTargetIdx] += 1;
    prev2 = prev1;
    prev1 = chosenTargetIdx;

    result.push({
      ...q,
      options: newOptions,
      correctIndex: chosenTargetIdx,
      originalOptionOrder: order,
    });
  }

  return result;
}

/**
 * Smart non-repeating question selector:
 * - Never duplicates any question within a test
 * - Prioritizes unseen questions first so every test set is fresh
 * - Rotates through seen questions only when unseen pool is exhausted
 */
export function selectSmartQuestions(
  pool: QuestionItem[],
  requestedCount: number,
  seenQuestionIds: Set<string>,
): QuestionItem[] {
  const uniqueMap = new Map<string, QuestionItem>();
  for (const q of pool) {
    if (!uniqueMap.has(q.id)) {
      uniqueMap.set(q.id, q);
    }
  }
  const uniquePool = Array.from(uniqueMap.values());
  const unseen = shuffleArray(uniquePool.filter((q) => !seenQuestionIds.has(q.id)));
  const seen = shuffleArray(uniquePool.filter((q) => seenQuestionIds.has(q.id)));
  const ordered = [...unseen, ...seen];
  return ordered.slice(0, Math.min(requestedCount, ordered.length));
}

export interface PracticeFilterOptions {
  subjectId?: string;
  topic?: string;
  difficulty?: DifficultyLevel | 'All';
  sourceFilter?: 'all' | 'pyq' | 'practice' | 'practical' | 'image';
  examAuthority?: string;
  count: number;
  durationMinutes: number;
  negativeMarking: number;
  title: string;
  mode: TestMode;
  examId?: string;
}

export function normalizeDifficulty(d: DifficultyLevel): DifficultyLevel {
  return d === 'Exam Level' ? 'Government Exam Level' : d;
}

export function buildPracticeSession(
  allQuestions: QuestionItem[],
  opts: PracticeFilterOptions,
  seenQuestionIds: Set<string>,
): ActiveTestSession | null {
  let filtered = allQuestions.filter((q) => q.approvalState !== 'pending' && q.approvalState !== 'rejected');

  if (opts.subjectId && opts.subjectId !== 'all') {
    filtered = filtered.filter((q) => q.subjectId === opts.subjectId);
  }
  if (opts.topic && opts.topic !== 'all') {
    filtered = filtered.filter((q) => q.topic === opts.topic);
  }
  if (opts.difficulty && opts.difficulty !== 'All') {
    const targetDiff = normalizeDifficulty(opts.difficulty);
    filtered = filtered.filter((q) => normalizeDifficulty(q.difficulty) === targetDiff);
  }
  if (opts.examAuthority && opts.examAuthority !== 'All') {
    filtered = filtered.filter((q) => q.examAuthority === opts.examAuthority);
  }
  if (opts.sourceFilter === 'pyq') {
    filtered = filtered.filter((q) => q.category === 'verified_pyq');
  } else if (opts.sourceFilter === 'practice') {
    filtered = filtered.filter((q) => q.category === 'practice_exam_level' || q.category === 'frequently_tested');
  } else if (opts.sourceFilter === 'practical') {
    filtered = filtered.filter((q) => q.category === 'practical_viva' || q.subjectId === 'practical_skills');
  } else if (opts.sourceFilter === 'image') {
    filtered = filtered.filter((q) => q.category === 'image_based' || Boolean(q.imageUrl));
  }

  const chosenRaw = selectSmartQuestions(filtered, opts.count, seenQuestionIds);
  if (chosenRaw.length === 0) return null;

  const chosen = balanceAndShuffleOptions(chosenRaw);
  const actualDuration = Math.max(5, Math.round((opts.durationMinutes * chosen.length) / Math.max(1, opts.count)));

  return {
    sessionId: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    examId: opts.examId || 'custom_practice',
    title: opts.title,
    subtitle: `${chosen.length} questions · ${opts.negativeMarking > 0 ? `-${opts.negativeMarking} negative` : 'No negative marking'}`,
    mode: opts.mode,
    questions: chosen,
    durationMinutes: actualDuration,
    marksPerQuestion: 1,
    negativeMarking: opts.negativeMarking,
    startedAtMs: Date.now(),
    remainingSec: actualDuration * 60,
    currentIndex: 0,
    answers: {},
    markedForReview: [],
    visitedIds: [chosen[0].id],
    instructionsConfirmed: false,
  };
}

/**
 * Assemble a blueprint-proportioned mock test for OSSSC, AIIMS CRE, DSSSB, ICMR, ESIC, RRB.
 * Honestly reports exact available question count if bank is smaller than official total.
 * Applies statistically balanced A/B/C/D option shuffling while preserving verbatim official PYQs.
 */
export function assembleBlueprintMock(
  blueprint: ExaminationBlueprint,
  allQuestions: QuestionItem[],
  seenQuestionIds: Set<string>,
  targetSize?: number,
): ActiveTestSession {
  const approved = allQuestions.filter((q) => q.approvalState !== 'pending' && q.approvalState !== 'rejected');
  const maxAvailable = Math.min(targetSize ?? blueprint.totalOfficialQuestions, approved.length);

  const selectedIds = new Set<string>();
  const assembledRaw: QuestionItem[] = [];

  for (const section of blueprint.sections) {
    const proportion = section.officialQuestionCount / blueprint.totalOfficialQuestions;
    const sectionTarget = Math.max(1, Math.round(proportion * maxAvailable));
    const sectionPool = approved.filter(
      (q) => section.subjectIds.includes(q.subjectId) && !selectedIds.has(q.id),
    );
    const picked = selectSmartQuestions(sectionPool, sectionTarget, seenQuestionIds);
    for (const q of picked) {
      if (!selectedIds.has(q.id) && assembledRaw.length < maxAvailable) {
        selectedIds.add(q.id);
        assembledRaw.push(q);
      }
    }
  }

  // Fill any remaining slots up to maxAvailable from remaining approved unseen questions
  if (assembledRaw.length < maxAvailable) {
    const remainderPool = approved.filter((q) => !selectedIds.has(q.id));
    const extras = selectSmartQuestions(remainderPool, maxAvailable - assembledRaw.length, seenQuestionIds);
    for (const q of extras) {
      selectedIds.add(q.id);
      assembledRaw.push(q);
    }
  }

  const assembled = balanceAndShuffleOptions(assembledRaw);
  const isScaled = assembled.length < blueprint.totalOfficialQuestions;
  const durationMinutes = isScaled
    ? Math.max(15, Math.round((blueprint.durationMinutes * assembled.length) / blueprint.totalOfficialQuestions))
    : blueprint.durationMinutes;

  return {
    sessionId: `mock_${blueprint.id}_${Date.now()}`,
    examId: blueprint.id,
    title: `${blueprint.shortCode} ${blueprint.postName} Mock`,
    subtitle: `${blueprint.patternYear} · ${assembled.length} Questions · ${durationMinutes} min`,
    mode: 'full_mock',
    questions: assembled,
    durationMinutes,
    marksPerQuestion: blueprint.marksPerQuestion,
    negativeMarking: blueprint.negativeMarking,
    startedAtMs: Date.now(),
    remainingSec: durationMinutes * 60,
    currentIndex: 0,
    answers: {},
    markedForReview: [],
    visitedIds: assembled[0] ? [assembled[0].id] : [],
    instructionsConfirmed: false,
    blueprintNote: isScaled
      ? `Honest bank notice: Official ${blueprint.shortCode} paper has ${blueprint.totalOfficialQuestions} questions. This blueprint-proportioned mock uses ${assembled.length} unique verified questions currently in the bank (duration scaled proportionally to ${durationMinutes} min).`
      : `Full ${blueprint.totalOfficialQuestions}-question ${blueprint.shortCode} blueprint (${blueprint.patternYear}) with statistically balanced option distribution.`,
  };
}

export function buildDailyWeakTopicTest(
  allQuestions: QuestionItem[],
  weakSubjectIds: string[],
  seenQuestionIds: Set<string>,
  count = 20,
): ActiveTestSession {
  const approved = allQuestions.filter((q) => q.approvalState !== 'pending' && q.approvalState !== 'rejected');
  const weakPool = weakSubjectIds.length
    ? approved.filter((q) => weakSubjectIds.includes(q.subjectId))
    : [];
  const primaryCount = Math.min(Math.ceil(count * 0.65), weakPool.length);
  const weakPicked = selectSmartQuestions(weakPool, primaryCount, seenQuestionIds);
  const pickedIds = new Set(weakPicked.map((q) => q.id));
  const restPool = approved.filter((q) => !pickedIds.has(q.id));
  const restPicked = selectSmartQuestions(restPool, count - weakPicked.length, seenQuestionIds);
  const combined = balanceAndShuffleOptions(shuffleArray([...weakPicked, ...restPicked]));

  return {
    sessionId: `daily20_${Date.now()}`,
    examId: 'daily_20',
    title: 'Daily 20 Smart Challenge',
    subtitle: weakSubjectIds.length
      ? `Prioritizing your weak subjects · ${combined.length} questions`
      : `Balanced all-subject DMLT sprint · ${combined.length} questions`,
    mode: 'daily_20',
    questions: combined,
    durationMinutes: 20,
    marksPerQuestion: 1,
    negativeMarking: 0.25,
    startedAtMs: Date.now(),
    remainingSec: 20 * 60,
    currentIndex: 0,
    answers: {},
    markedForReview: [],
    visitedIds: combined[0] ? [combined[0].id] : [],
    instructionsConfirmed: false,
  };
}

/**
 * Evaluate a completed test session.
 * Maps persisted `answers` back to canonical option indices so reopening any historical attempt
 * from Firestore or localStorage always matches canonical question options accurately.
 */
export function evaluateTestSession(session: ActiveTestSession, userId?: string): TestAttemptRecord {
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  const canonicalAnswers: Record<string, number> = {};

  const subjectAcc: Record<
    string,
    { total: number; attempted: number; correct: number; wrong: number; wrongTopics: Record<string, number> }
  > = {};

  for (const q of session.questions) {
    if (!subjectAcc[q.subjectId]) {
      subjectAcc[q.subjectId] = { total: 0, attempted: 0, correct: 0, wrong: 0, wrongTopics: {} };
    }
    subjectAcc[q.subjectId].total += 1;

    const selected = session.answers[q.id];
    if (selected === undefined) {
      unansweredCount += 1;
    } else {
      canonicalAnswers[q.id] = q.originalOptionOrder ? q.originalOptionOrder[selected] : selected;
      if (selected === q.correctIndex) {
        correctCount += 1;
        subjectAcc[q.subjectId].attempted += 1;
        subjectAcc[q.subjectId].correct += 1;
      } else {
        wrongCount += 1;
        subjectAcc[q.subjectId].attempted += 1;
        subjectAcc[q.subjectId].wrong += 1;
        subjectAcc[q.subjectId].wrongTopics[q.topic] = (subjectAcc[q.subjectId].wrongTopics[q.topic] || 0) + 1;
      }
    }
  }

  const attemptedCount = correctCount + wrongCount;
  const negativeMarks = Number((wrongCount * session.negativeMarking).toFixed(2));
  const score = Number((correctCount * session.marksPerQuestion - negativeMarks).toFixed(2));
  const maxScore = Number((session.questions.length * session.marksPerQuestion).toFixed(2));
  const accuracy = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;
  const timeSpentSec = Math.max(1, session.durationMinutes * 60 - session.remainingSec);

  const subjectStats: Record<string, SubjectPerformance> = {};
  let weakestSubject = 'None yet';
  let strongestSubject = 'None yet';
  let minAcc = 101;
  let maxAcc = -1;

  for (const [subjectId, stats] of Object.entries(subjectAcc)) {
    const subjAccPct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    const subjName = SUBJECT_MAP[subjectId]?.name || subjectId;
    const weakTopics = Object.entries(stats.wrongTopics)
      .sort((a, b) => b[1] - a[1])
      .map(([t]) => t);

    subjectStats[subjectId] = {
      subjectId,
      subjectName: subjName,
      total: stats.total,
      attempted: stats.attempted,
      correct: stats.correct,
      wrong: stats.wrong,
      accuracy: subjAccPct,
      weakTopics,
    };

    if (subjAccPct < minAcc) {
      minAcc = subjAccPct;
      weakestSubject = subjName;
    }
    if (subjAccPct > maxAcc) {
      maxAcc = subjAccPct;
      strongestSubject = subjName;
    }
  }

  return {
    id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId,
    examId: session.examId,
    title: session.title,
    mode: session.mode,
    totalQuestions: session.questions.length,
    attemptedCount,
    correctCount,
    wrongCount,
    unansweredCount,
    score,
    maxScore,
    negativeMarks,
    accuracy,
    timeSpentSec,
    questionIds: session.questions.map((q) => q.id),
    answers: canonicalAnswers,
    subjectStats,
    weakestSubject,
    strongestSubject,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Compute granular topic-wise performance breakdown for any test attempt.
 */
export function computeTopicPerformance(
  questions: QuestionItem[],
  answers: Record<string, number>,
): TopicPerformance[] {
  const map = new Map<
    string,
    { subjectId: string; subjectName: string; topic: string; total: number; attempted: number; correct: number; wrong: number }
  >();

  for (const q of questions) {
    const key = `${q.subjectId}::${q.topic}`;
    if (!map.has(key)) {
      map.set(key, {
        subjectId: q.subjectId,
        subjectName: SUBJECT_MAP[q.subjectId]?.name || q.subjectId,
        topic: q.topic,
        total: 0,
        attempted: 0,
        correct: 0,
        wrong: 0,
      });
    }
    const entry = map.get(key)!;
    entry.total += 1;
    const sel = answers[q.id];
    if (sel !== undefined) {
      entry.attempted += 1;
      if (sel === q.correctIndex) entry.correct += 1;
      else entry.wrong += 1;
    }
  }

  return Array.from(map.values())
    .map((e) => ({
      ...e,
      accuracy: e.total > 0 ? Math.round((e.correct / e.total) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong);
}

/**
 * Normalized similarity check for Admin Panel duplicate question detection
 */
export function findSimilarQuestion(
  candidateText: string,
  existingQuestions: QuestionItem[],
  excludeId?: string,
): { match: QuestionItem; similarity: number } | null {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2);

  const candWords = new Set(normalize(candidateText));
  if (candWords.size < 3) return null;

  let best: { match: QuestionItem; similarity: number } | null = null;
  for (const q of existingQuestions) {
    if (excludeId && q.id === excludeId) continue;
    const qWords = new Set(normalize(q.questionText));
    let overlap = 0;
    for (const w of candWords) {
      if (qWords.has(w)) overlap += 1;
    }
    const union = new Set([...candWords, ...qWords]).size;
    const sim = union > 0 ? overlap / union : 0;
    if (sim >= 0.55 && (!best || sim > best.similarity)) {
      best = { match: q, similarity: Math.round(sim * 100) };
    }
  }
  return best;
}

export function getCategoryLabel(cat: QuestionCategory): string {
  switch (cat) {
    case 'verified_pyq':
      return 'Verified PYQ';
    case 'practice_exam_level':
      return 'Original Exam-Level';
    case 'frequently_tested':
      return 'Frequently Tested Concept';
    case 'practical_viva':
      return 'Practical Viva';
    case 'image_based':
      return 'Image-Based';
  }
}
