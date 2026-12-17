import React from 'react';
import {
  Bookmark,
  CheckCircle2,
  FileDown,
  History,
  Play,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { SUBJECT_MAP } from '../data/syllabus';
import {
  downloadQuestionPackPdf,
  downloadWrongAnswerNotebookPdf,
} from '../services/pdfGenerator';
import type {
  BookmarkRecord,
  MistakeNotebookItem,
  QuestionItem,
  TestAttemptRecord,
} from '../types/exam';
import { getSubjectTheme } from '../utils/subjectThemes';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

interface RevisionHubViewProps {
  allQuestions: QuestionItem[];
  mistakes: MistakeNotebookItem[];
  bookmarks: BookmarkRecord[];
  attempts: TestAttemptRecord[];
  onToggleMistakeMastered: (questionId: string, mastered: boolean) => void;
  onUpdateBookmarkNote: (question: QuestionItem, note: string) => void;
  onRemoveBookmark: (questionId: string) => void;
  onStartRevisionQuiz: (
    questions: QuestionItem[],
    title: string,
    mode: 'wrong_retry' | 'bookmark_retry',
  ) => void;
  onOpenAttempt: (attempt: TestAttemptRecord) => void;
}

export const RevisionHubView: React.FC<RevisionHubViewProps> = ({
  allQuestions,
  mistakes,
  bookmarks,
  attempts,
  onToggleMistakeMastered,
  onUpdateBookmarkNote,
  onRemoveBookmark,
  onStartRevisionQuiz,
  onOpenAttempt,
}) => {
  const [activeTab, setActiveTab] = React.useState<'mistakes' | 'bookmarks' | 'history'>('mistakes');
  const [showMastered, setShowMastered] = React.useState(false);
  const [noteDrafts, setNoteDrafts] = React.useState<Record<string, string>>({});
  const [savedToastId, setSavedToastId] = React.useState<string | null>(null);
  const [pdfFeedback, setPdfFeedback] = React.useState<string | null>(null);

  const qMap = React.useMemo(
    () => Object.fromEntries(allQuestions.map((q) => [q.id, q])),
    [allQuestions],
  );

  const activeMistakeRecords = mistakes.filter(
    (m) => (showMastered ? true : !m.mastered) && qMap[m.questionId],
  );
  const unmasteredQuestions = mistakes
    .filter((m) => !m.mastered && qMap[m.questionId])
    .map((m) => qMap[m.questionId]);

  const bookmarkedQuestions = bookmarks
    .filter((b) => qMap[b.questionId])
    .map((b) => ({ record: b, question: qMap[b.questionId] }));

  const handleDownloadMistakesPdf = () => {
    const entries = activeMistakeRecords.map((record) => ({
      record,
      question: qMap[record.questionId],
    }));
    if (entries.length === 0) return;
    downloadWrongAnswerNotebookPdf(entries, showMastered);
    setPdfFeedback(
      `Downloaded A4 PDF with ${entries.length} ${entries.length === 1 ? 'question' : 'questions'}.`,
    );
    window.setTimeout(() => setPdfFeedback(null), 3500);
  };

  return (
    <div className="pb-28 md:pb-16">
      {/* Emerald & Deep Teal Revision Banner over Soft Mint Canvas */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0B2B24] via-[#11523E] to-[#16845D] text-white border-b border-white/10">
        <div className="lab-hero-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 md:py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-[15px] font-bold text-[#7EE8C3] mb-1.5">
                Personal Revision Hub · Mistakes, Bookmarks & Attempt History
              </p>
              <h1 className="text-[30px] sm:text-[36px] font-extrabold text-white leading-tight">
                Revision & Wrong Answer Notebook
              </h1>
              <p className="text-base sm:text-[17px] text-[#D7F0E6] mt-2 max-w-2xl leading-relaxed">
                Turn every missed question into permanent memory, export formatted A4 wrong-answer sheets, and inspect all past mock test reports.
              </p>
            </div>

            {/* Segmented Navigation Tabs */}
            <div className="flex items-center gap-1 p-1.5 bg-white/12 border border-white/15 rounded-xl self-start overflow-x-auto max-w-full">
              <button
                type="button"
                onClick={() => setActiveTab('mistakes')}
                className={`min-h-[42px] px-4 py-2 text-[15px] font-bold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'mistakes'
                    ? 'bg-white text-[#142B49] shadow-sm'
                    : 'text-white/90 hover:bg-white/10'
                }`}
              >
                Mistakes ({unmasteredQuestions.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('bookmarks')}
                className={`min-h-[42px] px-4 py-2 text-[15px] font-bold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'bookmarks'
                    ? 'bg-white text-[#142B49] shadow-sm'
                    : 'text-white/90 hover:bg-white/10'
                }`}
              >
                Saved ({bookmarkedQuestions.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`min-h-[42px] px-4 py-2 text-[15px] font-bold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'history'
                    ? 'bg-white text-[#142B49] shadow-sm'
                    : 'text-white/90 hover:bg-white/10'
                }`}
              >
                Attempts ({attempts.length})
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* TAB 1: WRONG ANSWER NOTEBOOK */}
        {activeTab === 'mistakes' && (
          <div className="space-y-5">
            <div className="bg-white border border-[#BFE2CF] rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={unmasteredQuestions.length === 0}
                    onClick={() =>
                      onStartRevisionQuiz(
                        unmasteredQuestions,
                        'Wrong Answer Notebook Retry',
                        'wrong_retry',
                      )
                    }
                    className="min-h-[46px] px-5 py-2 bg-[#16845D] hover:bg-[#116A4A] disabled:opacity-40 text-white text-[15px] font-bold rounded-xl flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Retry Active Mistakes ({unmasteredQuestions.length})</span>
                  </button>

                  <button
                    type="button"
                    disabled={activeMistakeRecords.length === 0}
                    onClick={handleDownloadMistakesPdf}
                    className="min-h-[46px] px-5 py-2 bg-[#142B49] hover:bg-[#0B1930] disabled:opacity-40 text-white text-[15px] font-bold rounded-xl flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <FileDown className="w-4 h-4 text-[#E5A83B]" />
                    <span>Download Notebook A4 PDF ({activeMistakeRecords.length})</span>
                  </button>
                </div>

                <label className="flex items-center gap-2 text-[15px] font-semibold text-[#355248] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showMastered}
                    onChange={(e) => setShowMastered(e.target.checked)}
                    className="w-4 h-4 accent-[#16845D]"
                  />
                  <span>Include mastered items</span>
                </label>
              </div>

              {pdfFeedback && (
                <p className="text-sm font-bold text-[#16845D] pt-2 border-t border-[#E6F4ED]">
                  {pdfFeedback}
                </p>
              )}
            </div>

            {activeMistakeRecords.length === 0 ? (
              <div className="bg-white border border-[#BFE2CF] rounded-2xl p-10 text-center shadow-sm">
                <CheckCircle2 className="w-10 h-10 text-[#16845D] mx-auto mb-3" />
                <p className="text-xl font-extrabold text-[#142B49] mb-1.5">
                  Your Wrong Answer Notebook is clean
                </p>
                <p className="text-[15px] text-[#4D627A] max-w-md mx-auto">
                  Whenever you miss a question in any mock test or topic quiz, it is automatically stored here with its explanation for targeted revision.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeMistakeRecords.map((m) => {
                  const q = qMap[m.questionId];
                  const subjName = SUBJECT_MAP[q.subjectId]?.name || q.subjectId;
                  const subjTheme = getSubjectTheme(q.subjectId);
                  return (
                    <article
                      key={m.questionId}
                      className="bg-white border border-[#BFE2CF] rounded-2xl p-5 sm:p-6 space-y-3.5 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6F4ED]">
                        <div className="text-sm text-[#4D627A] flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className={`font-extrabold ${subjTheme.subtleText}`}>{subjName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium">{q.topic}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[#D15B41] font-extrabold">
                            Missed {m.wrongCount}×
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleMistakeMastered(m.questionId, !m.mastered)}
                          className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                            m.mastered
                              ? 'bg-[#E6F4ED] border-[#16845D] text-[#0F573E]'
                              : 'bg-[#F2F5F9] border-[#C9D9EC] text-[#142B49] hover:border-[#16845D]'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{m.mastered ? 'Mastered' : 'Mark as Mastered'}</span>
                        </button>
                      </div>

                      <h3 className="text-[19px] sm:text-[21px] font-bold text-[#142B49] leading-[1.55]">
                        {q.questionText}
                      </h3>

                      {m.lastSelectedIndex !== q.correctIndex && q.options[m.lastSelectedIndex] && (
                        <div className="p-3.5 rounded-xl bg-[#FDF1ED] border border-[#E77960]/50 text-base text-[#9D341F] font-bold">
                          Your last choice ({LETTERS[m.lastSelectedIndex]}): {q.options[m.lastSelectedIndex]}
                        </div>
                      )}

                      <div className="p-4 sm:p-5 rounded-xl bg-[#E6F4ED] border border-[#16845D]/35 text-base sm:text-[17px] space-y-2">
                        <p className="font-extrabold text-[#116A4A]">
                          Correct Answer ({LETTERS[q.correctIndex]}): {q.options[q.correctIndex]}
                        </p>
                        <p className="text-[#142B49] leading-[1.65]">{q.explanation}</p>
                        {q.examTip && (
                          <p className="text-[15px] font-bold text-[#9E650A]">
                            Exam Tip: {q.examTip}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: BOOKMARKS & PERSONAL NOTES */}
        {activeTab === 'bookmarks' && (
          <div className="space-y-5">
            {bookmarkedQuestions.length > 0 && (
              <div className="bg-white border border-[#BFE2CF] rounded-2xl p-4 sm:p-5 flex flex-wrap gap-3 shadow-sm">
                <button
                  type="button"
                  onClick={() =>
                    onStartRevisionQuiz(
                      bookmarkedQuestions.map((b) => b.question),
                      'Bookmarked Questions Revision',
                      'bookmark_retry',
                    )
                  }
                  className="min-h-[46px] px-5 py-2.5 bg-[#087F8C] hover:bg-[#066570] text-white text-[15px] font-bold rounded-xl flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Practice Bookmarked Set ({bookmarkedQuestions.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadQuestionPackPdf(
                      'Bookmarked DMLT Questions',
                      `${bookmarkedQuestions.length} Saved Questions for Revision`,
                      bookmarkedQuestions.map((b) => b.question),
                      true,
                    )
                  }
                  className="min-h-[46px] px-5 py-2.5 bg-[#142B49] hover:bg-[#0B1930] text-white text-[15px] font-bold rounded-xl flex items-center gap-2 cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-[#E5A83B]" />
                  <span>Export Saved PDF</span>
                </button>
              </div>
            )}

            {bookmarkedQuestions.length === 0 ? (
              <div className="bg-white border border-[#BFE2CF] rounded-2xl p-10 text-center shadow-sm">
                <Bookmark className="w-10 h-10 text-[#E5A83B] mx-auto mb-3" />
                <p className="text-xl font-extrabold text-[#142B49] mb-1.5">No bookmarked questions yet</p>
                <p className="text-[15px] text-[#4D627A] max-w-md mx-auto">
                  Tap the Save/Bookmark button on any question during a test, in PYQ Bank, or in Results to save it with your personal notes.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookmarkedQuestions.map(({ record, question }) => {
                  const draftVal = noteDrafts[question.id] ?? record.note;
                  const subjName = SUBJECT_MAP[question.subjectId]?.name || question.subjectId;
                  const subjTheme = getSubjectTheme(question.subjectId);
                  return (
                    <article
                      key={question.id}
                      className="bg-white border border-[#BFE2CF] rounded-2xl p-5 sm:p-6 space-y-3.5 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E6F4ED]">
                        <span className={`text-sm font-extrabold ${subjTheme.subtleText}`}>
                          {subjName} · {question.topic}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveBookmark(question.id)}
                          className="text-sm font-bold text-[#D15B41] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Remove</span>
                        </button>
                      </div>

                      <h3 className="text-[19px] sm:text-[20px] font-bold text-[#142B49] leading-[1.55]">
                        {question.questionText}
                      </h3>

                      <p className="text-base text-[#16845D] font-extrabold">
                        Answer ({LETTERS[question.correctIndex]}): {question.options[question.correctIndex]}
                      </p>

                      <div className="p-4 rounded-xl bg-[#F5F1E9] border border-[#E5DCCB] space-y-2">
                        <label className="block text-sm font-bold text-[#142B49]">
                          Personal Study Note
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            maxLength={500}
                            value={draftVal}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({ ...prev, [question.id]: e.target.value }))
                            }
                            placeholder="Add formula, mnemonic, or textbook page reference..."
                            className="flex-1 min-h-[46px] px-4 py-2 text-[15px] bg-white border border-[#D8CEBC] rounded-xl focus:border-[#087F8C] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateBookmarkNote(question, draftVal);
                              setSavedToastId(question.id);
                              window.setTimeout(() => setSavedToastId(null), 2000);
                            }}
                            className="min-h-[46px] px-5 py-2 bg-[#142B49] hover:bg-[#0B1930] text-white text-[15px] font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Save className="w-4 h-4" />
                            <span>{savedToastId === question.id ? 'Saved' : 'Save Note'}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ATTEMPT HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {attempts.length === 0 ? (
              <div className="bg-white border border-[#BFE2CF] rounded-2xl p-10 text-center shadow-sm">
                <History className="w-10 h-10 text-[#087F8C] mx-auto mb-3" />
                <p className="text-xl font-extrabold text-[#142B49] mb-1.5">No test attempts recorded yet</p>
                <p className="text-[15px] text-[#4D627A] max-w-md mx-auto">
                  Complete your first mock test or topic quiz to track score progression over time.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-[#BFE2CF] rounded-2xl divide-y divide-[#E6F4ED] overflow-hidden shadow-sm">
                {attempts.map((att) => (
                  <button
                    key={att.id}
                    type="button"
                    onClick={() => onOpenAttempt(att)}
                    className="w-full text-left p-5 sm:p-6 hover:bg-[#F2FAF6] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-[19px] font-extrabold text-[#142B49]">{att.title}</p>
                      <p className="text-sm sm:text-[15px] text-[#4D627A] mt-1">
                        {new Date(att.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        · Correct {att.correctCount}/{att.totalQuestions} · Accuracy {att.accuracy}% · Weakest:{' '}
                        <span className="font-semibold text-[#D15B41]">{att.weakestSubject}</span>
                      </p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="text-xl font-extrabold font-mono tabular-nums text-[#4169D8]">
                        {att.score} / {att.maxScore}
                      </p>
                      <p className="text-sm font-bold text-[#16845D]">Open Full Report & PDF →</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
