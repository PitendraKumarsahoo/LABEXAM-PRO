import { jsPDF } from 'jspdf';
import { SUBJECT_MAP } from '../data/syllabus';
import type { QuestionItem, TestAttemptRecord } from '../types/exam';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

function drawHeader(doc: jsPDF, title: string, subtitle: string) {
  doc.setFillColor(11, 31, 58); // Deep Navy #0B1F3A
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('LABEXAM PRO', 14, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(148, 226, 213);
  doc.text('India’s DMLT Government Exam Preparation Platform', 14, 17);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(title.slice(0, 62), 196, 11, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text(subtitle.slice(0, 74), 196, 17, { align: 'right' });
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 196, 23, { align: 'right' });
}

function drawFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 285, 196, 285);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('LABEXAM PRO · Free DMLT Exam Study Sheet · Verify official exam notifications on board portals', 14, 290);
    doc.text(`Page ${i} of ${pageCount}`, 196, 290, { align: 'right' });
  }
}

function ensureSpace(doc: jsPDF, y: number, needed: number): number {
  if (y + needed > 276) {
    doc.addPage();
    return 18;
  }
  return y;
}

export function downloadTestResultPdf(
  attempt: TestAttemptRecord,
  questions: QuestionItem[],
  includeExplanations = true,
  onlyIncorrect = false,
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const heading = onlyIncorrect
    ? `${attempt.title} — Incorrect Revision Sheet`
    : includeExplanations
      ? `${attempt.title} — Complete Result & Solutions`
      : `${attempt.title} — Score Report & Answer Key`;

  drawHeader(
    doc,
    heading,
    `Score: ${attempt.score}/${attempt.maxScore} · Accuracy: ${attempt.accuracy}% · Neg: -${attempt.negativeMarks}`,
  );

  let y = 36;

  // Summary score box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, 182, 26, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(11, 31, 58);
  doc.text('Performance Summary', 18, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const mins = Math.floor(attempt.timeSpentSec / 60);
  const secs = attempt.timeSpentSec % 60;
  doc.text(
    `Net Score: ${attempt.score} / ${attempt.maxScore}    |    Correct: ${attempt.correctCount}    |    Incorrect: ${attempt.wrongCount}    |    Unanswered: ${attempt.unansweredCount}`,
    18,
    y + 14,
  );
  doc.text(
    `Accuracy: ${attempt.accuracy}%    |    Negative Marks: -${attempt.negativeMarks}    |    Time Taken: ${mins}m ${secs}s    |    Weakest: ${attempt.weakestSubject}`,
    18,
    y + 21,
  );
  y += 33;

  // Subject breakdown table
  const subjects = Object.values(attempt.subjectStats).sort((a, b) => a.accuracy - b.accuracy);
  if (subjects.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(11, 31, 58);
    doc.text('Subject-Wise Diagnostic & Weak Topic Focus', 14, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    for (const s of subjects) {
      y = ensureSpace(doc, y, 8);
      const focus = s.weakTopics.length > 0 ? `Revise: ${s.weakTopics.slice(0, 2).join(', ')}` : 'Strong performance';
      doc.setTextColor(s.accuracy < 60 ? 185 : 15, s.accuracy < 60 ? 28 : 118, s.accuracy < 60 ? 28 : 110);
      doc.text(`${s.subjectName}: ${s.accuracy}% (${s.correct}/${s.total} correct) — ${focus}`, 16, y);
      y += 5.5;
    }
    y += 4;
  }

  // Question list
  const filtered = onlyIncorrect
    ? questions.filter((q) => attempt.answers[q.id] !== undefined && attempt.answers[q.id] !== q.correctIndex)
    : questions;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(11, 31, 58);
  doc.text(
    onlyIncorrect
      ? `Incorrect Questions for Revision (${filtered.length})`
      : `Question-by-Question Review (${filtered.length} Questions)`,
    14,
    y,
  );
  y += 6;

  filtered.forEach((q, idx) => {
    const selected = attempt.answers[q.id];
    const status =
      selected === undefined ? 'UNANSWERED' : selected === q.correctIndex ? 'CORRECT' : 'INCORRECT';

    const subjName = SUBJECT_MAP[q.subjectId]?.name || q.subjectId;
    const metaLine = [
      subjName,
      q.topic,
      q.examAuthority && q.examYear ? `${q.examAuthority} ${q.examYear}` : q.verificationStatus,
      `Status: ${status}`,
    ].join('  |  ');

    const qLines = doc.splitTextToSize(`Q${idx + 1}. ${q.questionText}`, 180);
    const expLines = includeExplanations
      ? doc.splitTextToSize(`Explanation: ${q.explanation}${q.examTip ? `  Exam Tip: ${q.examTip}` : ''}`, 176)
      : [];

    const estHeight = 14 + qLines.length * 4.6 + q.options.length * 4.5 + expLines.length * 4.2 + 10;
    y = ensureSpace(doc, y, Math.min(estHeight, 70));

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(metaLine.slice(0, 115), 14, y);
    y += 4.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(qLines, 14, y);
    y += qLines.length * 4.5 + 1.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    q.options.forEach((opt, oi) => {
      y = ensureSpace(doc, y, 6);
      const isCorrectOpt = oi === q.correctIndex;
      const isSelectedWrong = selected === oi && oi !== q.correctIndex;
      if (isCorrectOpt) {
        doc.setTextColor(5, 150, 105);
        doc.setFont('helvetica', 'bold');
      } else if (isSelectedWrong) {
        doc.setTextColor(220, 38, 38);
        doc.setFont('helvetica', 'bold');
      } else {
        doc.setTextColor(51, 65, 85);
        doc.setFont('helvetica', 'normal');
      }
      const marker = isCorrectOpt ? ' [Correct]' : isSelectedWrong ? ' [Your Answer]' : '';
      const optLines = doc.splitTextToSize(`(${LETTERS[oi]}) ${opt}${marker}`, 174);
      doc.text(optLines, 18, y);
      y += optLines.length * 4.2 + 0.6;
    });

    if (includeExplanations) {
      y = ensureSpace(doc, y, expLines.length * 4.2 + 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      doc.setTextColor(15, 118, 110);
      doc.text(expLines, 16, y + 1.5);
      y += expLines.length * 4.1 + 3.5;
    }

    doc.setDrawColor(226, 232, 240);
    doc.line(14, y, 196, y);
    y += 5;
  });

  drawFooter(doc);
  const safeName = attempt.title.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40);
  const suffix = onlyIncorrect ? 'incorrect_revision' : includeExplanations ? 'full_solutions' : 'answer_key';
  doc.save(`labexam_pro_${safeName}_${suffix}.pdf`);
}

export function downloadQuestionPackPdf(
  title: string,
  subtitle: string,
  questions: QuestionItem[],
  includeSolutions = true,
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  drawHeader(doc, title, subtitle);

  let y = 35;

  // Honest source notice
  doc.setFillColor(240, 253, 250);
  doc.setDrawColor(153, 246, 228);
  doc.roundedRect(14, y, 182, 12, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(15, 118, 110);
  doc.text(
    'Source Authenticity Note: Each question clearly states its verification status & syllabus source. Original practice items are never labeled official board papers.',
    17,
    y + 7,
  );
  y += 18;

  questions.forEach((q, idx) => {
    const subjName = SUBJECT_MAP[q.subjectId]?.name || q.subjectId;
    const tag = q.examAuthority && q.examYear ? `${q.examAuthority} ${q.examYear}` : q.verificationStatus;
    const qLines = doc.splitTextToSize(`Q${idx + 1}. ${q.questionText}`, 180);

    y = ensureSpace(doc, y, 28 + qLines.length * 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`${subjName}  |  ${q.topic}  |  ${tag}  |  ${q.difficulty}`, 14, y);
    y += 4.3;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(qLines, 14, y);
    y += qLines.length * 4.5 + 1.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(51, 65, 85);
    q.options.forEach((opt, oi) => {
      y = ensureSpace(doc, y, 5.5);
      const optLines = doc.splitTextToSize(`(${LETTERS[oi]}) ${opt}`, 174);
      doc.text(optLines, 18, y);
      y += optLines.length * 4.2 + 0.5;
    });

    if (includeSolutions) {
      const ansText = `Answer: (${LETTERS[q.correctIndex]}) — ${q.explanation}`;
      const ansLines = doc.splitTextToSize(ansText, 176);
      y = ensureSpace(doc, y, ansLines.length * 4.2 + 5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.3);
      doc.setTextColor(5, 150, 105);
      doc.text(ansLines, 16, y + 1.5);
      y += ansLines.length * 4.1 + 3;
    }

    doc.setDrawColor(226, 232, 240);
    doc.line(14, y, 196, y);
    y += 5;
  });

  drawFooter(doc);
  const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40);
  doc.save(`labexam_pro_${safeName}.pdf`);
}

export interface WrongNotebookPdfEntry {
  record: {
    questionId: string;
    subjectId: string;
    topic: string;
    wrongCount: number;
    lastSelectedIndex: number;
    mastered: boolean;
    updatedAt: string;
  };
  question: QuestionItem;
}

export function downloadWrongAnswerNotebookPdf(
  entries: WrongNotebookPdfEntry[],
  includeMastered: boolean,
): void {
  if (entries.length === 0) return;

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const activeCount = entries.filter((e) => !e.record.mastered).length;
  const masteredCount = entries.length - activeCount;
  const totalMisses = entries.reduce((sum, e) => sum + Math.max(1, e.record.wrongCount), 0);

  drawHeader(
    doc,
    'Wrong Answer Revision Notebook (A4)',
    `${entries.length} Questions (${activeCount} Active · ${masteredCount} Mastered) · ${totalMisses} Total Misses`,
  );

  let y = 36;

  // Compute subject-wise mistake breakdown
  const subjCounts: Record<string, { name: string; count: number; misses: number }> = {};
  for (const { record, question } of entries) {
    const name = SUBJECT_MAP[question.subjectId]?.name || question.subjectId;
    if (!subjCounts[question.subjectId]) {
      subjCounts[question.subjectId] = { name, count: 0, misses: 0 };
    }
    subjCounts[question.subjectId].count += 1;
    subjCounts[question.subjectId].misses += Math.max(1, record.wrongCount);
  }
  const rankedSubjects = Object.values(subjCounts).sort((a, b) => b.misses - a.misses);
  const topSubjectsText = rankedSubjects
    .slice(0, 3)
    .map((s) => `${s.name} (${s.count} Qs)`)
    .join(', ');

  // Summary box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, 182, 26, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(11, 31, 58);
  doc.text('Wrong Answer Notebook Summary', 18, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Scope: ${includeMastered ? 'Active + Mastered Mistakes' : 'Active Mistakes Only'}    |    Questions: ${entries.length}    |    Repeat Misses: ${totalMisses}`,
    18,
    y + 14,
  );
  const focusLines = doc.splitTextToSize(
    `Priority Subjects to Revise: ${topSubjectsText || 'General DMLT Syllabus'}`,
    174,
  );
  doc.setTextColor(15, 118, 110);
  doc.text(focusLines[0] || '', 18, y + 21);
  y += 33;

  // Sort entries with most frequently missed questions first
  const sortedEntries = [...entries].sort((a, b) => {
    if (a.record.mastered !== b.record.mastered) return a.record.mastered ? 1 : -1;
    return b.record.wrongCount - a.record.wrongCount;
  });

  sortedEntries.forEach(({ record, question: q }, idx) => {
    const subjName = SUBJECT_MAP[q.subjectId]?.name || q.subjectId;
    const sourceTag =
      q.examAuthority && q.examYear ? `${q.examAuthority} ${q.examYear}` : q.verificationStatus;
    const statusLabel = record.mastered ? 'MASTERED' : 'NEEDS REVISION';
    const metaLine = `${subjName}  |  ${q.topic}  |  ${sourceTag}  |  Missed ${record.wrongCount}x  |  ${statusLabel}`;

    const qLines = doc.splitTextToSize(`Q${idx + 1}. ${q.questionText}`, 180);
    const expLines = doc.splitTextToSize(`Explanation: ${q.explanation}`, 176);
    const distractorLines = q.distractorNotes
      ? doc.splitTextToSize(`Why other options fail: ${q.distractorNotes}`, 176)
      : [];
    const tipLines = q.examTip ? doc.splitTextToSize(`Exam Tip: ${q.examTip}`, 176) : [];

    const estBlock = 20 + qLines.length * 4.5 + q.options.length * 4.5 + expLines.length * 4.2;
    y = ensureSpace(doc, y, Math.min(estBlock, 74));

    // Meta line
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(metaLine.slice(0, 118), 14, y);
    y += 4.5;

    // Question text
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(qLines, 14, y);
    y += qLines.length * 4.5 + 1.5;

    // Options with Correct + Student's Last Incorrect Choice clearly highlighted
    doc.setFontSize(8.8);
    q.options.forEach((opt, oi) => {
      y = ensureSpace(doc, y, 6);
      const isCorrectOpt = oi === q.correctIndex;
      const isLastWrong = oi === record.lastSelectedIndex && oi !== q.correctIndex;
      if (isCorrectOpt) {
        doc.setTextColor(5, 150, 105);
        doc.setFont('helvetica', 'bold');
      } else if (isLastWrong) {
        doc.setTextColor(220, 38, 38);
        doc.setFont('helvetica', 'bold');
      } else {
        doc.setTextColor(51, 65, 85);
        doc.setFont('helvetica', 'normal');
      }
      const marker = isCorrectOpt
        ? ' [Correct Answer]'
        : isLastWrong
          ? ' [Your Last Choice - Wrong]'
          : '';
      const optLines = doc.splitTextToSize(`(${LETTERS[oi]}) ${opt}${marker}`, 174);
      doc.text(optLines, 18, y);
      y += optLines.length * 4.2 + 0.6;
    });

    // Explanation block
    y = ensureSpace(doc, y, expLines.length * 4.1 + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(15, 118, 110);
    doc.text(expLines, 16, y + 1.5);
    y += expLines.length * 4.1 + 2.5;

    if (distractorLines.length > 0) {
      y = ensureSpace(doc, y, distractorLines.length * 4.0 + 4);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      doc.setTextColor(71, 85, 105);
      doc.text(distractorLines, 16, y);
      y += distractorLines.length * 4.0 + 2;
    }

    if (tipLines.length > 0) {
      y = ensureSpace(doc, y, tipLines.length * 4.0 + 4);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.1);
      doc.setTextColor(180, 83, 9);
      doc.text(tipLines, 16, y);
      y += tipLines.length * 4.0 + 2;
    }

    doc.setDrawColor(226, 232, 240);
    doc.line(14, y + 1, 196, y + 1);
    y += 5.5;
  });

  drawFooter(doc);
  const dateStamp = new Date().toISOString().slice(0, 10);
  doc.save(`labexam_pro_wrong_answer_notebook_${dateStamp}.pdf`);
}
