import React from 'react';
import {
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileDown,
  Play,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { normalizeDifficulty } from '../data/questionBank';
import { DMLT_SUBJECTS, SUBJECT_MAP } from '../data/syllabus';
import { downloadQuestionPackPdf } from '../services/pdfGenerator';
import { DIFFICULTY_LEVELS, type DifficultyLevel, type QuestionItem } from '../types/exam';
import { getSubjectTheme } from '../utils/subjectThemes';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

interface PyqBankViewProps {
  allQuestions: QuestionItem[];
  bookmarkedIds: Set<string>;
  onToggleBookmark: (q: QuestionItem) => void;
  onStartPyqTest: (questions: QuestionItem[], title: string) => void;
}

export const PyqBankView: React.FC<PyqBankViewProps> = ({
  allQuestions,
  bookmarkedIds,
  onToggleBookmark,
  onStartPyqTest,
}) => {
  const [boardFilter, setBoardFilter] = React.useState<string>('All');
  const [yearFilter, setYearFilter] = React.useState<string>('All');
  const [subjectFilter, setSubjectFilter] = React.useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = React.useState<DifficultyLevel | 'All'>('All');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [revealedIds, setRevealedIds] = React.useState<Set<string>>(new Set());

  const pyqQuestions = React.useMemo(
    () =>
      allQuestions.filter(
        (q) =>
          q.approvalState !== 'pending' &&
          q.approvalState !== 'rejected' &&
          (q.category === 'verified_pyq' || Boolean(q.examAuthority && q.examYear)),
      ),
    [allQuestions],
  );

  const boards = React.useMemo(() => {
    const set = new Set<string>();
    pyqQuestions.forEach((q) => {
      if (q.examAuthority) set.add(q.examAuthority);
    });
    return ['All', ...Array.from(set).sort()];
  }, [pyqQuestions]);

  const years = React.useMemo(() => {
    const set = new Set<number>();
    pyqQuestions.forEach((q) => {
      if (q.examYear) set.add(q.examYear);
    });
    return ['All', ...Array.from(set).sort((a, b) => b - a).map(String)];
  }, [pyqQuestions]);

  const filtered = React.useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return pyqQuestions.filter((item) => {
      if (boardFilter !== 'All' && item.examAuthority !== boardFilter) return false;
      if (yearFilter !== 'All' && String(item.examYear) !== yearFilter) return false;
      if (subjectFilter !== 'all' && item.subjectId !== subjectFilter) return false;
      if (
        difficultyFilter !== 'All' &&
        normalizeDifficulty(item.difficulty) !== normalizeDifficulty(difficultyFilter)
      ) {
        return false;
      }
      if (qLower) {
        const hay = `${item.questionText} ${item.topic} ${item.subtopic || ''} ${item.syllabusRef} ${item.examAuthority || ''}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [pyqQuestions, boardFilter, yearFilter, subjectFilter, difficultyFilter, searchQuery]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="pb-28 md:pb-16">
      {/* Rich Navy to Emerald PYQ Title Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0B1930] via-[#12394D] to-[#16845D] text-white border-b border-white/10">
        <div className="lab-hero-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 md:py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-[15px] font-bold text-[#6EE0B8] mb-1.5">
                Exam-Year Tagged Question Archive · Strict Source Transparency
              </p>
              <h1 className="text-[30px] sm:text-[36px] font-extrabold text-white leading-tight">
                Previous Year Questions (PYQ) Bank
              </h1>
              <p className="text-base sm:text-[17px] text-[#D4ECE4] mt-2 max-w-2xl leading-relaxed">
                Every question preserves its authentic board metadata, examination year, held date where verified, syllabus reference, and clear verification status.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={filtered.length === 0}
                onClick={() =>
                  onStartPyqTest(
                    filtered,
                    `PYQ Timed Test · ${boardFilter === 'All' ? 'All Boards' : boardFilter}${yearFilter !== 'All' ? ` ${yearFilter}` : ''}`,
                  )
                }
                className="min-h-[48px] px-5 py-2.5 bg-[#E5A83B] hover:bg-[#D4972C] disabled:opacity-40 text-[#0B1930] font-extrabold text-[15px] rounded-xl flex items-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Attempt as Timed Test ({filtered.length})</span>
              </button>

              <button
                type="button"
                disabled={filtered.length === 0}
                onClick={() =>
                  downloadQuestionPackPdf(
                    `DMLT PYQ Bank — ${boardFilter === 'All' ? 'All Boards' : boardFilter}`,
                    `${filtered.length} Exam-Tagged Questions · Year: ${yearFilter}`,
                    filtered,
                    true,
                  )
                }
                className="min-h-[48px] px-5 py-2.5 bg-white/12 hover:bg-white/22 disabled:opacity-40 text-white border border-white/25 font-bold text-[15px] rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Download A4 PDF</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content on Ice Blue Canvas */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Authenticity Standard Notice (Soft Mint surface) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#E6F4ED] border border-[#B5DEC8] flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#16845D] shrink-0 mt-0.5" />
          <p className="text-[15px] text-[#142B49] leading-relaxed">
            <strong className="text-[#116A4A]">Authenticity Standard:</strong> Reconstructed high-yield PYQ concepts are labeled{' '}
            <em>Reconstructed PYQ — Verified Concept</em> (never falsely presented as verbatim board booklets). Questions verified against official answer keys display{' '}
            <strong className="text-[#16845D]">Official Paper Verified</strong> and keep their exact original option order.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-white border border-[#C9D9EC] rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#4D627A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topic, stain, reagent..."
                className="w-full min-h-[46px] pl-10 pr-3 py-2 text-[15px] border border-[#C6D6E8] rounded-xl text-[#142B49] bg-[#F2F5F9]/60 focus:bg-white focus:border-[#087F8C] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by Examination Authority"
              value={boardFilter}
              onChange={(e) => setBoardFilter(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2 text-[15px] font-semibold border border-[#C6D6E8] rounded-xl bg-white text-[#142B49] focus:border-[#087F8C] focus:outline-none"
            >
              {boards.map((b) => (
                <option key={b} value={b}>
                  {b === 'All' ? 'All Exam Boards' : b}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Examination Year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2 text-[15px] font-semibold border border-[#C6D6E8] rounded-xl bg-white text-[#142B49] focus:border-[#087F8C] focus:outline-none"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y === 'All' ? 'All Years' : `Exam Year: ${y}`}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by DMLT Subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2 text-[15px] font-semibold border border-[#C6D6E8] rounded-xl bg-white text-[#142B49] focus:border-[#087F8C] focus:outline-none"
            >
              <option value="all">All 12 DMLT Subjects</option>
              {DMLT_SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code}. {s.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Difficulty"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'All')}
              className="w-full min-h-[46px] px-3.5 py-2 text-[15px] font-semibold border border-[#C6D6E8] rounded-xl bg-white text-[#142B49] focus:border-[#087F8C] focus:outline-none"
            >
              <option value="All">All 6 Difficulties</option>
              {DIFFICULTY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <p className="text-sm text-[#4D627A] font-mono font-semibold tabular-nums">
            Showing {filtered.length} of {pyqQuestions.length} exam-tagged questions
          </p>
        </div>

        {/* PYQ List */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#C9D9EC] rounded-2xl p-10 text-center shadow-sm">
            <p className="text-xl font-bold text-[#142B49] mb-1.5">No matching PYQ entries</p>
            <p className="text-[15px] text-[#4D627A]">
              Try clearing your search text or resetting the Board, Year, or Difficulty filter.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filtered.map((q, index) => {
              const isRevealed = revealedIds.has(q.id);
              const isBookmarked = bookmarkedIds.has(q.id);
              const subjName = SUBJECT_MAP[q.subjectId]?.name || q.subjectId;
              const subjTheme = getSubjectTheme(q.subjectId);
              const isOfficial =
                q.verificationStatus === 'Official Paper Verified' ||
                q.verificationStatus === 'Official Answer Key Verified';

              return (
                <article
                  key={q.id}
                  className="bg-white border border-[#C9D9EC] rounded-2xl overflow-hidden shadow-sm"
                >
                  {/* Clean Top Header Strip with Amber Exam-Year Label & Emerald Verification */}
                  <div className="px-5 sm:px-6 py-3.5 bg-[#F2F5F9] border-b border-[#DDE7F2] flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="font-mono font-extrabold text-[#9E650A]">
                        {q.examAuthority || 'DMLT Exam'} · {q.examYear || 'Recent'}
                      </span>
                      {q.examDate && (
                        <>
                          <span aria-hidden="true" className="text-[#9BAEC4]">·</span>
                          <span className="font-mono text-[#4D627A]">Held {q.examDate}</span>
                        </>
                      )}
                      <span aria-hidden="true" className="text-[#9BAEC4]">·</span>
                      <span className={`font-bold ${subjTheme.subtleText}`}>{subjName}</span>
                      <span aria-hidden="true" className="text-[#9BAEC4]">·</span>
                      <span className="text-[#4D627A] font-medium">{q.topic}</span>
                      <span aria-hidden="true" className="text-[#9BAEC4]">·</span>
                      <span className="text-[#4D627A]">{normalizeDifficulty(q.difficulty)}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(q)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                        isBookmarked
                          ? 'bg-[#FAF2E1] border-[#E5A83B] text-[#8A5A09]'
                          : 'bg-white border-[#C9D9EC] text-[#4D627A] hover:text-[#142B49]'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    {/* Readable Question Stem (19-22px) */}
                    <h2 className="text-[19px] sm:text-[21px] font-bold text-[#142B49] leading-[1.55]">
                      <span className="font-mono text-[#4169D8] mr-2 tabular-nums">#{index + 1}</span>
                      {q.questionText}
                    </h2>

                    {/* Readable Options (17-19px) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {q.options.map((opt, oi) => {
                        const showCorrect = isRevealed && oi === q.correctIndex;
                        return (
                          <div
                            key={oi}
                            className={`p-4 rounded-xl border text-[17px] sm:text-[18px] leading-snug flex items-start gap-2.5 ${
                              showCorrect
                                ? 'bg-[#E6F4ED] border-[#16845D] text-[#0E4A35] font-bold'
                                : 'bg-[#F2F5F9]/80 border-[#D5E1EE] text-[#1E334D]'
                            }`}
                          >
                            <span className="font-mono font-extrabold shrink-0">{LETTERS[oi]}.</span>
                            <span>{opt}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Reveal Toggle & Source Transparency Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => toggleReveal(q.id)}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EAF1FA] hover:bg-[#DCE7F7] border border-[#C2D6F0] text-[#142B49] text-[15px] font-bold flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        {isRevealed ? <EyeOff className="w-4 h-4 text-[#4169D8]" /> : <Eye className="w-4 h-4 text-[#4169D8]" />}
                        <span>{isRevealed ? 'Hide Answer & Explanation' : 'View Answer & Explanation'}</span>
                      </button>

                      <div className="text-sm flex flex-wrap items-center gap-2">
                        <span className={`font-bold ${isOfficial ? 'text-[#16845D]' : 'text-[#087F8C]'}`}>
                          {q.verificationStatus}
                        </span>
                        {q.sourceUrl && (
                          <>
                            <span aria-hidden="true" className="text-[#9BAEC4]">·</span>
                            <a
                              href={q.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#4169D8] hover:underline inline-flex items-center gap-1 font-bold"
                            >
                              <span>Official Reference</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Expanded Explanation (Mint Highlight Surface) */}
                    {isRevealed && (
                      <div className="p-5 rounded-xl bg-[#E6F4ED] border border-[#16845D]/40 space-y-2.5 text-base sm:text-[17px]">
                        <p className="font-extrabold text-[#16845D] flex items-center gap-1.5">
                          <CheckCircle2 className="w-5 h-5" />
                          <span>Correct Answer: Option {LETTERS[q.correctIndex]}</span>
                        </p>
                        <p className="text-[#142B49] leading-[1.65]">{q.explanation}</p>
                        {q.distractorNotes && (
                          <p className="text-[#355248] text-[15px] leading-relaxed">
                            <strong className="text-[#142B49]">Why other options are wrong:</strong> {q.distractorNotes}
                          </p>
                        )}
                        {q.examTip && (
                          <p className="text-[#142B49] text-[15px] font-semibold">
                            <strong className="text-[#9E650A]">Exam Tip:</strong> {q.examTip}
                          </p>
                        )}
                        <p className="text-sm text-[#4D627A] pt-1">
                          Syllabus Mapping: {q.syllabusRef} · {q.sourceReference}
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
