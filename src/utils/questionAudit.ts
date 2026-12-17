import type { QuestionItem } from '../types/exam';
import { normalizeDifficulty } from '../data/questionBank';

export type AuditIssueSeverity = 'critical' | 'warning' | 'info';

export interface QuestionAuditIssue {
  questionId: string;
  severity: AuditIssueSeverity;
  code:
    | 'INVALID_ANSWER_KEY'
    | 'DUPLICATE_OPTIONS'
    | 'LONGEST_OPTION_BIAS'
    | 'MISSING_EXPLANATION'
    | 'AMBIGUOUS_PHRASING'
    | 'MISSING_PYQ_METADATA'
    | 'SIMILAR_QUESTION';
  message: string;
  relatedQuestionId?: string;
}

export interface BankQualityAuditReport {
  totalQuestions: number;
  answerDistribution: {
    counts: [number, number, number, number];
    percentages: [number, number, number, number];
    maxDeviationPct: number;
    isBalanced: boolean;
    maxConsecutiveSame: number;
  };
  longestOptionStats: {
    strictLongestCount: number;
    strictLongestPct: number;
    ratioOutlierCount: number;
    isBiasControlled: boolean;
  };
  difficultyBreakdown: Record<string, number>;
  categoryBreakdown: Record<string, number>;
  duplicatePairs: Array<{
    q1Id: string;
    q2Id: string;
    similarityPct: number;
    preview: string;
  }>;
  issues: QuestionAuditIssue[];
  criticalCount: number;
  warningCount: number;
  qualityScore: number; // 0-100 composite quality index
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2),
  );
}

/**
 * Audit a single question for structural, psychometric, and metadata quality issues.
 */
export function auditSingleQuestion(q: QuestionItem): QuestionAuditIssue[] {
  const issues: QuestionAuditIssue[] = [];

  if (
    !Array.isArray(q.options) ||
    q.options.length !== 4 ||
    q.correctIndex < 0 ||
    q.correctIndex > 3 ||
    !Number.isInteger(q.correctIndex)
  ) {
    issues.push({
      questionId: q.id,
      severity: 'critical',
      code: 'INVALID_ANSWER_KEY',
      message: 'Question must have exactly 4 options and a valid correctIndex (0–3).',
    });
    return issues;
  }

  // Check duplicate or empty options
  const normalizedOpts = q.options.map((o) => o.trim().toLowerCase());
  if (normalizedOpts.some((o) => o.length === 0) || new Set(normalizedOpts).size < 4) {
    issues.push({
      questionId: q.id,
      severity: 'critical',
      code: 'DUPLICATE_OPTIONS',
      message: 'One or more options are empty or duplicated.',
    });
  }

  // Check longest-option bias ratio (> 1.45x avg distractor length for non-short numeric options)
  const lengths = q.options.map((o) => o.trim().length);
  const correctLen = lengths[q.correctIndex];
  const distractorLens = lengths.filter((_, idx) => idx !== q.correctIndex);
  const avgDistractorLen = distractorLens.reduce((a, b) => a + b, 0) / 3;
  const maxDistractorLen = Math.max(...distractorLens);

  if (correctLen > 24 && correctLen > maxDistractorLen && correctLen > avgDistractorLen * 1.4) {
    issues.push({
      questionId: q.id,
      severity: 'warning',
      code: 'LONGEST_OPTION_BIAS',
      message: `Correct option (${correctLen} chars) is significantly longer than distractors (avg ${Math.round(avgDistractorLen)} chars).`,
    });
  }

  // Missing or overly brief explanation
  if (!q.explanation || q.explanation.trim().length < 30) {
    issues.push({
      questionId: q.id,
      severity: 'critical',
      code: 'MISSING_EXPLANATION',
      message: 'Explanation is missing or too brief (< 30 characters).',
    });
  }

  // Ambiguous phrasing check (e.g., "all of the above" / "both a and b" when options can shuffle)
  const joinedOpts = normalizedOpts.join(' ');
  if (
    joinedOpts.includes('both a and b') ||
    joinedOpts.includes('all of the above') ||
    joinedOpts.includes('none of the above')
  ) {
    issues.push({
      questionId: q.id,
      severity: 'warning',
      code: 'AMBIGUOUS_PHRASING',
      message: 'Contains positional phrasing ("All/None of the above" or "Both A and B") which conflicts with option shuffling.',
    });
  }

  // Missing PYQ source / year metadata
  if (q.category === 'verified_pyq') {
    if (!q.examAuthority || !q.examYear || q.examYear < 2005 || !q.sourceReference) {
      issues.push({
        questionId: q.id,
        severity: 'warning',
        code: 'MISSING_PYQ_METADATA',
        message: 'Verified PYQ is missing exam authority, valid exam year, or source reference.',
      });
    }
  }

  return issues;
}

/**
 * Full psychometric & editorial audit of a DMLT question bank.
 */
export function auditQuestionBank(questions: QuestionItem[]): BankQualityAuditReport {
  const total = questions.length;
  const counts: [number, number, number, number] = [0, 0, 0, 0];
  let strictLongestCount = 0;
  let ratioOutlierCount = 0;
  let maxConsecutiveSame = 0;
  let currentStreak = 0;
  let prevIdx = -1;

  const difficultyBreakdown: Record<string, number> = {};
  const categoryBreakdown: Record<string, number> = {};
  const issues: QuestionAuditIssue[] = [];

  for (const q of questions) {
    if (q.correctIndex >= 0 && q.correctIndex <= 3) {
      counts[q.correctIndex] += 1;
      if (q.correctIndex === prevIdx) {
        currentStreak += 1;
      } else {
        currentStreak = 1;
        prevIdx = q.correctIndex;
      }
      if (currentStreak > maxConsecutiveSame) {
        maxConsecutiveSame = currentStreak;
      }
    }

    const diff = normalizeDifficulty(q.difficulty);
    difficultyBreakdown[diff] = (difficultyBreakdown[diff] || 0) + 1;
    categoryBreakdown[q.category] = (categoryBreakdown[q.category] || 0) + 1;

    const lens = q.options.map((o) => o.trim().length);
    const cLen = lens[q.correctIndex] ?? 0;
    const dLens = lens.filter((_, i) => i !== q.correctIndex);
    const maxOther = Math.max(...dLens, 0);
    const avgOther = dLens.reduce((a, b) => a + b, 0) / Math.max(1, dLens.length);

    if (cLen > maxOther) strictLongestCount += 1;
    if (cLen > 24 && cLen > avgOther * 1.4) ratioOutlierCount += 1;

    issues.push(...auditSingleQuestion(q));
  }

  // Pairwise similarity / duplicate detection
  const duplicatePairs: BankQualityAuditReport['duplicatePairs'] = [];
  const tokenCache = questions.map((q) => ({ q, tokens: tokenize(q.questionText) }));

  for (let i = 0; i < tokenCache.length; i++) {
    for (let j = i + 1; j < tokenCache.length; j++) {
      const a = tokenCache[i];
      const b = tokenCache[j];
      if (a.tokens.size < 4 || b.tokens.size < 4) continue;
      let overlap = 0;
      for (const w of a.tokens) {
        if (b.tokens.has(w)) overlap += 1;
      }
      const union = a.tokens.size + b.tokens.size - overlap;
      const sim = union > 0 ? overlap / union : 0;
      if (sim >= 0.58) {
        const similarityPct = Math.round(sim * 100);
        duplicatePairs.push({
          q1Id: a.q.id,
          q2Id: b.q.id,
          similarityPct,
          preview: a.q.questionText.slice(0, 90),
        });
        issues.push({
          questionId: a.q.id,
          severity: 'warning',
          code: 'SIMILAR_QUESTION',
          message: `High wording similarity (${similarityPct}%) with question ${b.q.id}.`,
          relatedQuestionId: b.q.id,
        });
      }
    }
  }

  const percentages: [number, number, number, number] = [
    total ? Math.round((counts[0] / total) * 100) : 0,
    total ? Math.round((counts[1] / total) * 100) : 0,
    total ? Math.round((counts[2] / total) * 100) : 0,
    total ? Math.round((counts[3] / total) * 100) : 0,
  ];
  const maxDeviationPct = Math.max(...percentages.map((p) => Math.abs(p - 25)));
  const isBalanced = total >= 4 ? maxDeviationPct <= 8 : true;

  const strictLongestPct = total ? Math.round((strictLongestCount / total) * 100) : 0;
  const isBiasControlled = strictLongestPct <= 35 && ratioOutlierCount <= Math.ceil(total * 0.08);

  const criticalCount = issues.filter((i) => i.severity === 'critical').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;

  // Composite psychometric quality score (0-100)
  let qualityScore = 100;
  qualityScore -= Math.min(35, maxDeviationPct * 1.4);
  if (strictLongestPct > 30) qualityScore -= Math.min(25, (strictLongestPct - 30) * 0.9);
  qualityScore -= Math.min(25, criticalCount * 10);
  qualityScore -= Math.min(15, warningCount * 1.5);
  qualityScore = Math.max(0, Math.min(100, Math.round(qualityScore)));

  return {
    totalQuestions: total,
    answerDistribution: {
      counts,
      percentages,
      maxDeviationPct,
      isBalanced,
      maxConsecutiveSame,
    },
    longestOptionStats: {
      strictLongestCount,
      strictLongestPct,
      ratioOutlierCount,
      isBiasControlled,
    },
    difficultyBreakdown,
    categoryBreakdown,
    duplicatePairs,
    issues,
    criticalCount,
    warningCount,
    qualityScore,
  };
}
