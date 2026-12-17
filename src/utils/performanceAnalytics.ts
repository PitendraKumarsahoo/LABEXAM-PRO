import { DMLT_SUBJECTS, SUBJECT_MAP } from '../data/syllabus';
import type { QuestionItem, TestAttemptRecord } from '../types/exam';

export interface SubjectAggregate {
  subjectId: string;
  subjectName: string;
  totalQuestions: number;
  correct: number;
  wrong: number;
  accuracy: number;
  topicsPracticed: number;
}

export interface TopicAggregate {
  subjectId: string;
  subjectName: string;
  topic: string;
  total: number;
  correct: number;
  wrong: number;
  accuracy: number;
}

export interface StudentPerformanceSummary {
  totalAttempts: number;
  totalQuestionsSolved: number;
  averageScorePct: number;
  highestScorePct: number;
  averageAccuracy: number;
  avgSecondsPerQuestion: number;
  subjectAggregates: SubjectAggregate[];
  subjectAccuracyMap: Record<string, SubjectAggregate>;
  weakestSubject: SubjectAggregate | null;
  strongestSubject: SubjectAggregate | null;
  weakTopics: TopicAggregate[];
  accuracyTrendDelta: number | null; // latest attempt accuracy - previous attempt accuracy
  recentTrend: Array<{ label: string; scorePct: number; accuracy: number }>;
  narrativeInsight: string;
  timeManagementInsight: string;
  actionSuggestions: string[];
  coveredSubjectsCount: number;
}

/**
 * Genuine cross-attempt performance analytics engine.
 * Computes real metrics strictly from actual submitted attempts (zero fabricated stats).
 */
export function analyzeStudentPerformance(
  attempts: TestAttemptRecord[],
  allQuestions: QuestionItem[],
): StudentPerformanceSummary | null {
  if (attempts.length === 0) return null;

  const qMap = new Map(allQuestions.map((q) => [q.id, q]));
  const totalAttempts = attempts.length;
  const totalQuestionsSolved = attempts.reduce((acc, a) => acc + a.attemptedCount, 0);

  const scorePcts = attempts.map((a) =>
    a.maxScore > 0 ? Math.max(0, Math.round((a.score / a.maxScore) * 100)) : 0,
  );
  const averageScorePct = Math.round(scorePcts.reduce((a, b) => a + b, 0) / totalAttempts);
  const highestScorePct = Math.max(...scorePcts);
  const averageAccuracy = Math.round(
    attempts.reduce((acc, a) => acc + a.accuracy, 0) / totalAttempts,
  );

  const totalTimeSec = attempts.reduce((acc, a) => acc + (a.timeSpentSec || 0), 0);
  const avgSecondsPerQuestion =
    totalQuestionsSolved > 0 ? Math.round(totalTimeSec / totalQuestionsSolved) : 0;

  // Subject & topic aggregation across all attempts
  const subjMap = new Map<
    string,
    { total: number; correct: number; wrong: number; topics: Set<string> }
  >();
  const topicMap = new Map<
    string,
    { subjectId: string; topic: string; total: number; correct: number; wrong: number }
  >();

  for (const att of attempts) {
    for (const [sid, s] of Object.entries(att.subjectStats || {})) {
      if (!subjMap.has(sid)) {
        subjMap.set(sid, { total: 0, correct: 0, wrong: 0, topics: new Set() });
      }
      const entry = subjMap.get(sid)!;
      entry.total += s.total;
      entry.correct += s.correct;
      entry.wrong += s.wrong;
    }

    for (const qid of att.questionIds || []) {
      const q = qMap.get(qid);
      if (!q) continue;
      if (!subjMap.has(q.subjectId)) {
        subjMap.set(q.subjectId, { total: 0, correct: 0, wrong: 0, topics: new Set() });
      }
      subjMap.get(q.subjectId)!.topics.add(q.topic);

      const tKey = `${q.subjectId}::${q.topic}`;
      if (!topicMap.has(tKey)) {
        topicMap.set(tKey, { subjectId: q.subjectId, topic: q.topic, total: 0, correct: 0, wrong: 0 });
      }
      const tEntry = topicMap.get(tKey)!;
      tEntry.total += 1;
      const sel = att.answers?.[qid];
      if (sel !== undefined) {
        if (sel === q.correctIndex) tEntry.correct += 1;
        else tEntry.wrong += 1;
      }
    }
  }

  const subjectAggregates: SubjectAggregate[] = Array.from(subjMap.entries())
    .filter(([, v]) => v.total > 0)
    .map(([sid, v]) => ({
      subjectId: sid,
      subjectName: SUBJECT_MAP[sid]?.name || sid,
      totalQuestions: v.total,
      correct: v.correct,
      wrong: v.wrong,
      accuracy: Math.round((v.correct / v.total) * 100),
      topicsPracticed: v.topics.size,
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const subjectAccuracyMap: Record<string, SubjectAggregate> = Object.fromEntries(
    subjectAggregates.map((s) => [s.subjectId, s]),
  );

  const weakestSubject = subjectAggregates[0] || null;
  const strongestSubject =
    subjectAggregates.length > 0 ? subjectAggregates[subjectAggregates.length - 1] : null;

  const weakTopics: TopicAggregate[] = Array.from(topicMap.values())
    .filter((t) => t.total > 0)
    .map((t) => ({
      subjectId: t.subjectId,
      subjectName: SUBJECT_MAP[t.subjectId]?.name || t.subjectId,
      topic: t.topic,
      total: t.total,
      correct: t.correct,
      wrong: t.wrong,
      accuracy: Math.round((t.correct / t.total) * 100),
    }))
    .filter((t) => t.accuracy < 75 || t.wrong > 0)
    .sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong)
    .slice(0, 6);

  // Attempts are ordered newest-first
  const accuracyTrendDelta =
    attempts.length >= 2 ? attempts[0].accuracy - attempts[1].accuracy : null;

  const recentTrend = attempts
    .slice(0, 6)
    .reverse()
    .map((att, idx) => ({
      label: `Test ${idx + 1}`,
      scorePct: att.maxScore > 0 ? Math.max(0, Math.round((att.score / att.maxScore) * 100)) : 0,
      accuracy: att.accuracy,
    }));

  // Craft genuine narrative improvement guidance
  let narrativeInsight = `You have completed ${totalAttempts} ${totalAttempts === 1 ? 'test' : 'tests'} with an average accuracy of ${averageAccuracy}%.`;
  if (
    strongestSubject &&
    weakestSubject &&
    strongestSubject.subjectId !== weakestSubject.subjectId
  ) {
    const topWeakTopic = weakTopics.find((t) => t.subjectId === weakestSubject.subjectId);
    narrativeInsight = `Your ${strongestSubject.subjectName} performance is ${strongestSubject.accuracy}%, while ${weakestSubject.subjectName} is currently ${weakestSubject.accuracy}%.${
      topWeakTopic
        ? ` Focus next on "${topWeakTopic.topic}" before your next full-length mock.`
        : ` Revise core ${weakestSubject.subjectName} notes and attempt a 20-question topic drill.`
    }`;
  } else if (weakestSubject) {
    narrativeInsight = `Your current accuracy in ${weakestSubject.subjectName} is ${weakestSubject.accuracy}%. Expand practice across remaining DMLT subjects (${subjectAggregates.length}/${DMLT_SUBJECTS.length} covered so far) to build balanced exam readiness.`;
  }

  let timeManagementInsight = 'Complete more timed tests to establish your pacing baseline.';
  if (avgSecondsPerQuestion > 0) {
    if (avgSecondsPerQuestion < 25) {
      timeManagementInsight = `Fast pace (${avgSecondsPerQuestion}s/Q). Slow down slightly on multi-step calculation and clinical interpretation stems to protect against negative marking.`;
    } else if (avgSecondsPerQuestion <= 65) {
      timeManagementInsight = `Balanced exam pacing (${avgSecondsPerQuestion}s/Q) — right inside the ideal 45–65 sec window for OSSSC and AIIMS CRE 100-question papers.`;
    } else {
      timeManagementInsight = `Deliberate pace (${avgSecondsPerQuestion}s/Q). Practice timed 20-question drills to bring average speed under 60s/Q for 90-minute CBT exams like AIIMS CRE and RRB.`;
    }
  }

  const actionSuggestions: string[] = [];
  if (weakestSubject) {
    actionSuggestions.push(
      `Revise ${weakestSubject.subjectName} (${weakestSubject.accuracy}% accuracy) using topic-wise practice sets before attempting another full mock.`,
    );
  }
  if (weakTopics[0]) {
    actionSuggestions.push(
      `High-priority topic: "${weakTopics[0].topic}" (${weakTopics[0].accuracy}% accuracy, ${weakTopics[0].wrong} missed). Review explanations carefully.`,
    );
  }
  if (accuracyTrendDelta !== null) {
    if (accuracyTrendDelta > 0) {
      actionSuggestions.push(
        `Positive momentum: your accuracy improved by +${accuracyTrendDelta}% compared to your previous attempt.`,
      );
    } else if (accuracyTrendDelta < 0) {
      actionSuggestions.push(
        `Your accuracy dipped by ${Math.abs(accuracyTrendDelta)}% in the latest test — review your Wrong Answer Notebook to eliminate repeat errors.`,
      );
    }
  }
  if (subjectAggregates.length < DMLT_SUBJECTS.length) {
    actionSuggestions.push(
      `Syllabus coverage: ${subjectAggregates.length} of ${DMLT_SUBJECTS.length} DMLT subjects practiced so far. Cover remaining subjects to avoid surprises in full mocks.`,
    );
  }

  return {
    totalAttempts,
    totalQuestionsSolved,
    averageScorePct,
    highestScorePct,
    averageAccuracy,
    avgSecondsPerQuestion,
    subjectAggregates,
    subjectAccuracyMap,
    weakestSubject,
    strongestSubject,
    weakTopics,
    accuracyTrendDelta,
    recentTrend,
    narrativeInsight,
    timeManagementInsight,
    actionSuggestions,
    coveredSubjectsCount: subjectAggregates.length,
  };
}
