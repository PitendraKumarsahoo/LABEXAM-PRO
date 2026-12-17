import React from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  FileDown,
  FileText,
  Info,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import { EXAMINATION_BLUEPRINTS } from '../data/examinations';
import { assembleBlueprintMock } from '../data/questionBank';
import { downloadQuestionPackPdf } from '../services/pdfGenerator';
import type { ExaminationBlueprint, QuestionItem } from '../types/exam';

interface MockTestsViewProps {
  allQuestions: QuestionItem[];
  seenQuestionIds: Set<string>;
  onLaunchMock: (blueprint: ExaminationBlueprint, size?: number) => void;
}

function getBoardHeaderStyle(bp: ExaminationBlueprint) {
  if (bp.governmentType.includes('Odisha')) {
    return {
      header: 'bg-gradient-to-r from-[#087F8C] to-[#0B5D6B]',
      cta: 'bg-[#087F8C] hover:bg-[#066570]',
      accentText: 'text-[#087F8C]',
      difficultyLabel: 'State Govt Exam Level',
    };
  }
  if (bp.governmentType.includes('Delhi')) {
    return {
      header: 'bg-gradient-to-r from-[#4348B8] to-[#2F358F]',
      cta: 'bg-[#4348B8] hover:bg-[#353999]',
      accentText: 'text-[#4348B8]',
      difficultyLabel: 'Advanced Competitive Level',
    };
  }
  if (bp.shortCode.includes('ICMR') || bp.shortCode.includes('ESIC')) {
    return {
      header: 'bg-gradient-to-r from-[#16845D] to-[#0F6546]',
      cta: 'bg-[#16845D] hover:bg-[#116A4A]',
      accentText: 'text-[#16845D]',
      difficultyLabel: 'Central Technical Level',
    };
  }
  return {
    header: 'bg-gradient-to-r from-[#142B49] via-[#264B96] to-[#4169D8]',
    cta: 'bg-[#4169D8] hover:bg-[#3254B8]',
    accentText: 'text-[#4169D8]',
    difficultyLabel: 'National CBT Exam Level',
  };
}

export const MockTestsView: React.FC<MockTestsViewProps> = ({
  allQuestions,
  seenQuestionIds,
  onLaunchMock,
}) => {
  const [selectedBlueprint, setSelectedBlueprint] = React.useState<ExaminationBlueprint | null>(null);
  const [selectedSize, setSelectedSize] = React.useState<'full' | 50 | 25>('full');
  const [govFilter, setGovFilter] = React.useState<'All' | 'Odisha' | 'Central' | 'Delhi'>('All');

  const approvedCount = React.useMemo(
    () => allQuestions.filter((q) => q.approvalState !== 'pending' && q.approvalState !== 'rejected').length,
    [allQuestions],
  );

  const filteredBlueprints = EXAMINATION_BLUEPRINTS.filter((bp) => {
    if (govFilter === 'All') return true;
    if (govFilter === 'Odisha') return bp.governmentType.includes('Odisha');
    if (govFilter === 'Delhi') return bp.governmentType.includes('Delhi');
    return bp.governmentType.includes('Central');
  });

  const handleDownloadBlueprintPaper = (bp: ExaminationBlueprint) => {
    const previewSession = assembleBlueprintMock(bp, allQuestions, seenQuestionIds, 40);
    downloadQuestionPackPdf(
      `${bp.shortCode} ${bp.postName} Practice Paper`,
      `${bp.patternYear} · ${previewSession.questions.length} Blueprint Questions · Negative: ${bp.negativeMarking}`,
      previewSession.questions,
      true,
    );
  };

  return (
    <div className="pb-28 md:pb-16">
      {/* Authoritative Deep Navy & Royal Blue Page Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0B1930] via-[#142B49] to-[#234894] text-white border-b border-white/10">
        <div className="lab-hero-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 md:py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-[15px] font-bold text-[#7CE4EE] mb-1.5">
                Official Board-Specific Blueprints · Balanced Non-Repeating Sets
              </p>
              <h1 className="text-[30px] sm:text-[36px] font-extrabold text-white leading-tight">
                Full-Length Government Mock Tests
              </h1>
              <p className="text-base sm:text-[17px] text-[#D2E2F5] mt-2 max-w-2xl leading-relaxed">
                Each examination blueprint enforces its exact question count, timer, negative marking, and section distribution.{' '}
                <span className="font-mono font-bold text-[#E5A83B] tabular-nums">{approvedCount}</span> audited DMLT questions are live and ready.
              </p>
            </div>

            {/* Clean Segmented Board Filter */}
            <div className="flex items-center gap-1 p-1.5 bg-white/12 border border-white/15 rounded-xl self-start">
              {(['All', 'Odisha', 'Central', 'Delhi'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setGovFilter(tab)}
                  className={`min-h-[42px] px-4 py-2 text-[15px] font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    govFilter === tab
                      ? 'bg-white text-[#142B49] shadow-sm'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content on Ice Blue Canvas */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredBlueprints.map((bp) => {
            const actualFullCount = Math.min(bp.totalOfficialQuestions, approvedCount);
            const style = getBoardHeaderStyle(bp);
            const isFullAvailable = actualFullCount >= bp.totalOfficialQuestions;

            return (
              <article
                key={bp.id}
                className="bg-white border border-[#C9D9EC] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Color-coded Board Authority Header */}
                  <div className={`${style.header} px-6 py-5 text-white`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-white/85 mb-1.5">
                      <span>
                        {bp.governmentType} · {bp.patternYear}
                      </span>
                      <span>Verified {bp.lastVerifiedDate}</span>
                    </div>
                    <h2 className="text-[21px] sm:text-[23px] font-extrabold text-white leading-snug">
                      {bp.shortCode} — {bp.postName}
                    </h2>
                    <p className="text-sm sm:text-[15px] text-white/85 mt-1">{bp.authority}</p>
                  </div>

                  <div className="p-6">
                    {/* Availability & Difficulty Line (Clean Unboxed Metadata) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm mb-4 pb-3 border-b border-[#EAF1FA]">
                      <span className={`font-bold ${style.accentText}`}>{style.difficultyLabel}</span>
                      <span className="font-semibold text-[#16845D] flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" />
                        <span>
                          {isFullAvailable
                            ? `Full ${bp.totalOfficialQuestions}-Q Paper Available`
                            : `${actualFullCount} Scaled Blueprint Qs Ready`}
                        </span>
                      </span>
                    </div>

                    {/* 4 Key Exam Specs */}
                    <div className="grid grid-cols-4 gap-2 py-3.5 px-2.5 rounded-xl bg-[#EAF1FA]/75 border border-[#D2DFEE] mb-5 text-center">
                      <div>
                        <p className="text-xs font-semibold text-[#4D627A]">Questions</p>
                        <p className={`text-lg font-extrabold font-mono tabular-nums mt-0.5 ${style.accentText}`}>
                          {actualFullCount}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#4D627A]">Max Marks</p>
                        <p className="text-lg font-extrabold font-mono tabular-nums text-[#142B49] mt-0.5">
                          {bp.maxMarks}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#4D627A]">Duration</p>
                        <p className="text-lg font-extrabold font-mono tabular-nums text-[#142B49] mt-0.5">
                          {bp.durationMinutes}m
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#4D627A]">Negative</p>
                        <p className="text-lg font-extrabold font-mono tabular-nums text-[#D15B41] mt-0.5">
                          {bp.negativeMarking > 0 ? `-${bp.negativeMarking}` : '0'}
                        </p>
                      </div>
                    </div>

                    {/* Official Section Split */}
                    <div className="mb-4">
                      <p className="text-xs font-mono font-bold text-[#4D627A] mb-2">
                        OFFICIAL SECTION DISTRIBUTION
                      </p>
                      <div className="space-y-2">
                        {bp.sections.map((sec) => (
                          <div key={sec.label} className="flex items-center justify-between text-[15px]">
                            <span className="text-[#1E334D] font-medium">{sec.label}</span>
                            <span className="font-mono font-bold tabular-nums text-[#142B49]">
                              {sec.officialQuestionCount} Qs
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <p className="text-sm text-[#4D627A] leading-relaxed bg-[#F2F5F9] p-4 rounded-xl border border-[#DCE6F2] mb-5">
                      <strong className="text-[#142B49]">Qualification:</strong> {bp.qualification}.{' '}
                      {bp.patternNote}
                    </p>

                    <div className="space-y-3 pt-4 border-t border-[#EAF1FA]">
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSize('full');
                            setSelectedBlueprint(bp);
                          }}
                          className={`flex-1 min-h-[48px] px-4 py-2.5 ${style.cta} text-white font-bold text-[15px] rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer`}
                        >
                          <Play className="w-4 h-4" />
                          <span>Configure & Start Mock</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadBlueprintPaper(bp)}
                          className="min-h-[48px] px-4 py-2.5 bg-[#F2F5F9] hover:bg-[#EAF1FA] text-[#142B49] border border-[#C6D6E8] font-bold text-[15px] rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <FileDown className="w-4 h-4 text-[#087F8C]" />
                          <span>Sample PDF</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-[#4D627A]">
                        <a
                          href={bp.officialNotificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#4169D8] inline-flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Official Scheme PDF</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        {bp.answerKeyNoticeUrl && (
                          <a
                            href={bp.answerKeyNoticeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#087F8C] inline-flex items-center gap-1"
                          >
                            <span>2021 Answer-Key Notice</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Exam Length Picker Modal */}
      {selectedBlueprint && (
        <div className="fixed inset-0 z-50 bg-[#0B1930]/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl border border-[#C9D9EC] max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="bg-gradient-to-r from-[#142B49] to-[#264B96] text-white px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono font-bold text-[#7CE4EE] mb-1">
                  SELECT TEST LENGTH · {selectedBlueprint.shortCode}
                </p>
                <h2 className="text-xl font-extrabold text-white">
                  {selectedBlueprint.shortCode} {selectedBlueprint.postName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBlueprint(null)}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white/12 hover:bg-white/22 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="mb-5">
                <p className="text-[15px] font-bold text-[#142B49] mb-2">Choose Set Length</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'full', label: `Full (${Math.min(selectedBlueprint.totalOfficialQuestions, approvedCount)} Qs)` },
                      { id: 50, label: 'Mini (50 Qs)' },
                      { id: 25, label: 'Sprint (25 Qs)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={String(opt.id)}
                      type="button"
                      onClick={() => setSelectedSize(opt.id)}
                      className={`min-h-[46px] px-3 py-2 text-sm font-bold rounded-xl border transition-colors cursor-pointer ${
                        selectedSize === opt.id
                          ? 'bg-[#4169D8] text-white border-[#4169D8]'
                          : 'bg-[#F2F5F9] text-[#142B49] border-[#C9D9EC] hover:border-[#4169D8]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 text-[15px] text-[#1E334D] mb-6">
                <div className="flex items-start gap-3 p-4 rounded-xl bg-[#EAF1FA] border border-[#C7D8F2]">
                  <Info className="w-5 h-5 text-[#4169D8] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#142B49]">Marking Scheme</p>
                    <p className="text-sm text-[#4D627A] mt-0.5">
                      +{selectedBlueprint.marksPerQuestion} mark per correct answer ·{' '}
                      {selectedBlueprint.negativeMarking > 0
                        ? `-${selectedBlueprint.negativeMarking} mark deducted per wrong answer`
                        : 'No negative marking'}{' '}
                      · 0 marks for unanswered.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-xl bg-[#E6F4ED] border border-[#BEE2D0]">
                  <Clock className="w-5 h-5 text-[#16845D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#142B49]">Balanced Exam Assembly</p>
                    <p className="text-sm text-[#355248] mt-0.5">
                      Options are evenly balanced across A, B, C, and D (preserving verbatim official PYQ order), and you review CBT instructions before the timer starts.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const bp = selectedBlueprint;
                    const sz = selectedSize === 'full' ? undefined : selectedSize;
                    setSelectedBlueprint(null);
                    onLaunchMock(bp, sz);
                  }}
                  className="flex-1 min-h-[50px] px-6 py-3 bg-[#087F8C] hover:bg-[#066570] text-white font-bold text-base rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Proceed to Exam Instructions</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBlueprint(null)}
                  className="min-h-[50px] px-5 py-3 bg-white border border-[#C9D9EC] text-[#142B49] font-bold text-base rounded-xl hover:bg-[#F2F5F9] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
