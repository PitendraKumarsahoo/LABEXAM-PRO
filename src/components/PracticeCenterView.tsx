import React from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileDown,
  Image as ImageIcon,
  Layers,
  Microscope,
  Play,
} from 'lucide-react';
import { normalizeDifficulty } from '../data/questionBank';
import { DMLT_SUBJECTS, SUBJECT_MAP } from '../data/syllabus';
import { downloadQuestionPackPdf } from '../services/pdfGenerator';
import {
  DIFFICULTY_LEVELS,
  type DifficultyLevel,
  type QuestionItem,
  type TestAttemptRecord,
} from '../types/exam';
import { analyzeStudentPerformance } from '../utils/performanceAnalytics';
import { getSubjectIcon, getSubjectTheme } from '../utils/subjectThemes';

interface PracticeCenterViewProps {
  allQuestions: QuestionItem[];
  seenQuestionIds: Set<string>;
  attempts: TestAttemptRecord[];
  initialSubjectId?: string;
  onStartCustomPractice: (config: {
    subjectId: string;
    topic: string;
    difficulty: DifficultyLevel | 'All';
    sourceFilter: 'all' | 'pyq' | 'practice' | 'practical' | 'image';
    count: number;
    durationMinutes: number;
    negativeMarking: number;
    title: string;
  }) => void;
}

export const PracticeCenterView: React.FC<PracticeCenterViewProps> = ({
  allQuestions,
  seenQuestionIds,
  attempts,
  initialSubjectId,
  onStartCustomPractice,
}) => {
  const [subjectId, setSubjectId] = React.useState<string>(initialSubjectId || 'hematology');
  const [topic, setTopic] = React.useState<string>('all');
  const [difficulty, setDifficulty] = React.useState<DifficultyLevel | 'All'>('All');
  const [sourceFilter, setSourceFilter] = React.useState<
    'all' | 'pyq' | 'practice' | 'practical' | 'image'
  >('all');
  const [count, setCount] = React.useState<number>(20);
  const [negativeMarking, setNegativeMarking] = React.useState<number>(0.25);
  const [syllabusOpen, setSyllabusOpen] = React.useState(false);

  React.useEffect(() => {
    if (initialSubjectId) {
      setSubjectId(initialSubjectId);
      setTopic('all');
    }
  }, [initialSubjectId]);

  const approvedQuestions = React.useMemo(
    () => allQuestions.filter((q) => q.approvalState !== 'pending' && q.approvalState !== 'rejected'),
    [allQuestions],
  );

  const perf = React.useMemo(
    () => analyzeStudentPerformance(attempts, approvedQuestions),
    [attempts, approvedQuestions],
  );

  const accBySubject = React.useMemo(() => {
    const map: Record<string, number> = {};
    if (!perf) return map;
    for (const s of perf.subjectAggregates) {
      map[s.subjectId] = s.accuracy;
    }
    return map;
  }, [perf]);

  const activeSubject = subjectId === 'all' ? null : SUBJECT_MAP[subjectId];
  const activeTheme = subjectId === 'all' ? null : getSubjectTheme(subjectId);

  const matchingQuestions = React.useMemo(() => {
    return approvedQuestions.filter((q) => {
      if (subjectId !== 'all' && q.subjectId !== subjectId) return false;
      if (topic !== 'all' && q.topic !== topic) return false;
      if (difficulty !== 'All' && normalizeDifficulty(q.difficulty) !== normalizeDifficulty(difficulty)) {
        return false;
      }
      if (sourceFilter === 'pyq' && q.category !== 'verified_pyq') return false;
      if (
        sourceFilter === 'practice' &&
        q.category !== 'practice_exam_level' &&
        q.category !== 'frequently_tested'
      ) {
        return false;
      }
      if (sourceFilter === 'practical' && q.category !== 'practical_viva' && q.subjectId !== 'practical_skills') {
        return false;
      }
      if (sourceFilter === 'image' && q.category !== 'image_based' && !q.imageUrl) return false;
      return true;
    });
  }, [approvedQuestions, subjectId, topic, difficulty, sourceFilter]);

  const unseenInMatch = matchingQuestions.filter((q) => !seenQuestionIds.has(q.id)).length;
  const effectiveCount = Math.min(count, matchingQuestions.length);
  const estimatedMinutes = Math.max(5, effectiveCount);

  const handleLaunch = () => {
    if (matchingQuestions.length === 0) return;
    const subjTitle = activeSubject ? activeSubject.name : 'All DMLT Subjects';
    const topicSuffix = topic !== 'all' ? ` · ${topic}` : '';
    onStartCustomPractice({
      subjectId,
      topic,
      difficulty,
      sourceFilter,
      count: effectiveCount,
      durationMinutes: estimatedMinutes,
      negativeMarking,
      title: `${subjTitle}${topicSuffix}`,
    });
  };

  return (
    <div className="pb-28 md:pb-16">
      {/* Vibrant Medical Teal to Royal Blue Academic Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0B1930] via-[#0B5C6B] to-[#2B4EB5] text-white border-b border-white/10">
        <div className="lab-hero-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 md:py-12">
          <p className="text-[15px] font-bold text-[#7CE4EE] mb-1.5">
            Subject-Wise, Topic-Wise, Practical Viva & Image-Based Practice
          </p>
          <h1 className="text-[30px] sm:text-[36px] font-extrabold text-white leading-tight">
            DMLT Subjects & Custom Practice Builder
          </h1>
          <p className="text-base sm:text-[17px] text-[#D7E9F7] mt-2 max-w-2xl leading-relaxed">
            Explore all 12 color-coded Odisha 2022 DMLT syllabus disciplines, filter across 6 difficulty tiers, and launch balanced non-repeating practice sets.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Colorful 12-Subject Quick Selector Grid */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#142B49]">
                Choose a Clinical Subject
              </h2>
              <p className="text-sm sm:text-[15px] text-[#4D627A]">
                Tap any subject card to configure chapters, difficulty, and negative marking below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSubjectId('all');
                setTopic('all');
              }}
              className={`min-h-[42px] text-sm font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer ${
                subjectId === 'all'
                  ? 'bg-[#142B49] text-white shadow-sm'
                  : 'bg-white text-[#142B49] border border-[#C9D9EC] hover:bg-[#EAF1FA]'
              }`}
            >
              All 12 Mixed ({approvedQuestions.length} Qs)
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {DMLT_SUBJECTS.map((s) => {
              const isSelected = subjectId === s.id;
              const theme = getSubjectTheme(s.id);
              const qCount = approvedQuestions.filter((q) => q.subjectId === s.id).length;
              const acc = accBySubject[s.id];

              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSubjectId(s.id);
                    setTopic('all');
                  }}
                  className="text-left p-4 rounded-2xl border transition-all duration-150 cursor-pointer flex flex-col justify-between gap-3 shadow-sm hover:-translate-y-0.5"
                  style={
                    isSelected
                      ? {
                          backgroundColor: theme.accentHex,
                          borderColor: theme.accentHex,
                          color: '#FFFFFF',
                        }
                      : {
                          backgroundColor: theme.tintHex,
                          borderColor: theme.borderHex,
                          color: '#142B49',
                        }
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-white/20 text-white' : `${theme.iconBg} text-white`
                      }`}
                    >
                      {getSubjectIcon(s.id, 'w-5 h-5')}
                    </span>
                    <span
                      className={`text-xs font-mono tabular-nums font-bold ${
                        isSelected ? 'text-white/90' : theme.subtleText
                      }`}
                    >
                      {qCount} Qs · {s.topics.length}T
                    </span>
                  </div>
                  <div>
                    <p className="text-[15px] sm:text-base font-extrabold leading-snug line-clamp-2">
                      {s.name}
                    </p>
                    {acc !== undefined ? (
                      <p
                        className={`text-xs font-mono font-bold mt-1 ${
                          isSelected ? 'text-white/90' : acc < 60 ? 'text-[#C84332]' : 'text-[#16845D]'
                        }`}
                      >
                        Your accuracy: {acc}%
                      </p>
                    ) : (
                      <p className={`text-xs font-medium mt-1 ${isSelected ? 'text-white/80' : 'text-[#4D627A]'}`}>
                        {s.dmltYear}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Special Spotlight Modes: Soft Mint Practical Viva & Soft Lavender Image-Based */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => {
              setSubjectId('all');
              setTopic('all');
              setSourceFilter('practical');
              setDifficulty('All');
              setCount(20);
            }}
            className={`text-left p-6 rounded-2xl border transition-all cursor-pointer shadow-sm ${
              sourceFilter === 'practical'
                ? 'bg-[#E6F4ED] border-[#16845D] ring-2 ring-[#16845D]/20'
                : 'bg-[#E6F4ED]/75 border-[#BFE2CF] hover:bg-[#E6F4ED]'
            }`}
          >
            <div className="flex items-center gap-2.5 text-[#16845D] mb-2">
              <Microscope className="w-5 h-5" />
              <span className="text-xs font-mono font-extrabold">OSSSC 25-MARK SECTION FOCUS</span>
            </div>
            <h2 className="text-[19px] sm:text-[21px] font-extrabold text-[#142B49] mb-1">
              Practical Viva & Bench SOP MCQs
            </h2>
            <p className="text-[15px] text-[#355248] leading-relaxed">
              Vacutainer order of draw, anticoagulants, staining steps, pipetting, dilution math, centrifuge RCF, and biomedical waste rules.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setSubjectId('all');
              setTopic('all');
              setSourceFilter('image');
              setDifficulty('All');
              setCount(10);
            }}
            className={`text-left p-6 rounded-2xl border transition-all cursor-pointer shadow-sm ${
              sourceFilter === 'image'
                ? 'bg-[#EEEAF9] border-[#6D48C7] ring-2 ring-[#6D48C7]/20'
                : 'bg-[#EEEAF9]/75 border-[#D5C9F2] hover:bg-[#EEEAF9]'
            }`}
          >
            <div className="flex items-center gap-2.5 text-[#6D48C7] mb-2">
              <ImageIcon className="w-5 h-5" />
              <span className="text-xs font-mono font-extrabold">VISUAL MICROSCOPY & SEROLOGY</span>
            </div>
            <h2 className="text-[19px] sm:text-[21px] font-extrabold text-[#142B49] mb-1">
              Image-Based Identification Questions
            </h2>
            <p className="text-[15px] text-[#433A63] leading-relaxed">
              Identify peripheral blood smear cells, Gram-stained bacterial clusters, and ABO/Rh porcelain tile agglutination reactions.
            </p>
          </button>
        </section>

        {/* Interactive Practice Configurator + Deep Navy Sticky Summary Deck */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-[#D2DFEE] rounded-2xl p-6 sm:p-7 space-y-6 shadow-sm">
            {/* Subject Dropdown */}
            <div>
              <label htmlFor="practice-subject" className="block text-[15px] font-bold text-[#142B49] mb-2">
                1. Selected DMLT Subject
              </label>
              <select
                id="practice-subject"
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setTopic('all');
                }}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-[#C6D6E8] bg-[#F2F5F9]/60 focus:bg-white text-base font-bold text-[#142B49] focus:border-[#4169D8] focus:outline-none"
              >
                <option value="all">All 12 DMLT Subjects (Mixed)</option>
                {DMLT_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}. {s.name} ({s.dmltYear})
                  </option>
                ))}
              </select>
              {activeSubject && (
                <p className={`text-sm font-semibold mt-1.5 ${activeTheme?.subtleText || 'text-[#4D627A]'}`}>
                  {activeSubject.odishaPaperRef}
                </p>
              )}
            </div>

            {/* Topic Picker */}
            {activeSubject && (
              <div>
                <label htmlFor="practice-topic" className="block text-[15px] font-bold text-[#142B49] mb-2">
                  2. Narrow Down to Specific Chapter / Topic (Optional)
                </label>
                <select
                  id="practice-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-[#C6D6E8] bg-[#F2F5F9]/60 focus:bg-white text-base font-medium text-[#142B49] focus:border-[#4169D8] focus:outline-none"
                >
                  <option value="all">All Topics in {activeSubject.name}</option>
                  {activeSubject.topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Question Source Filter */}
            <div>
              <p className="text-[15px] font-bold text-[#142B49] mb-2">3. Question Source Mode</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: 'Mixed All' },
                    { id: 'pyq', label: 'PYQs Only' },
                    { id: 'practice', label: 'Exam Practice' },
                    { id: 'practical', label: 'Practical Viva' },
                    { id: 'image', label: 'Image-Based' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSourceFilter(item.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-[15px] font-bold border transition-colors cursor-pointer ${
                      sourceFilter === item.id
                        ? 'bg-[#142B49] text-white border-[#142B49]'
                        : 'bg-[#F2F5F9] text-[#142B49] border-[#C9D9EC] hover:border-[#142B49]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Test Length, 6-Tier Difficulty & Negative Marking */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <p className="text-[15px] font-bold text-[#142B49] mb-2">4. Question Count</p>
                <div className="grid grid-cols-4 gap-2">
                  {[10, 20, 30, 50].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setCount(num)}
                      className={`min-h-[46px] rounded-xl font-mono text-base font-extrabold border transition-colors cursor-pointer ${
                        count === num
                          ? 'bg-[#087F8C] text-white border-[#087F8C]'
                          : 'bg-[#F2F5F9] text-[#142B49] border-[#C9D9EC] hover:border-[#087F8C]'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[15px] font-bold text-[#142B49] mb-2">
                  5. Difficulty (6 Tiers) & Negative Marking
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <select
                    aria-label="Difficulty level"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as DifficultyLevel | 'All')}
                    className="min-h-[46px] px-3 rounded-xl border border-[#C6D6E8] bg-white text-[15px] font-semibold text-[#142B49]"
                  >
                    <option value="All">All 6 Levels</option>
                    {DIFFICULTY_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Negative marking setting"
                    value={negativeMarking}
                    onChange={(e) => setNegativeMarking(Number(e.target.value))}
                    className="min-h-[46px] px-3 rounded-xl border border-[#C6D6E8] bg-white text-[15px] font-semibold text-[#142B49]"
                  >
                    <option value={0.25}>-0.25 (OSSSC/DSSSB)</option>
                    <option value={0.33}>-0.33 (RRB)</option>
                    <option value={0}>No Negative (AIIMS CRE)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Summary & Launch Card (Rich Deep Navy Surface) */}
          <aside className="lg:col-span-4 bg-gradient-to-b from-[#142B49] to-[#0B1930] text-white rounded-2xl p-6 space-y-5 sticky top-20 shadow-lg">
            <div className="flex items-center gap-2.5 text-[#7CE4EE]">
              <Layers className="w-5 h-5" />
              <h2 className="text-xl font-extrabold text-white">Ready Test Summary</h2>
            </div>

            <div className="space-y-3 text-[15px] border-y border-white/15 py-4">
              <div className="flex justify-between">
                <span className="text-[#C7D9EE]">Matching Bank Pool</span>
                <span className="font-mono font-bold tabular-nums text-white">
                  {matchingQuestions.length} Qs
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#C7D9EE]">Unseen Questions Ready</span>
                <span className="font-mono font-bold tabular-nums text-[#6EE0B8]">
                  {unseenInMatch} Qs
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#C7D9EE]">Questions in This Test</span>
                <span className="font-mono font-bold tabular-nums text-[#E5A83B]">
                  {effectiveCount} Qs
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#C7D9EE]">Time Allowance</span>
                <span className="font-mono font-bold tabular-nums text-white">
                  {estimatedMinutes} mins
                </span>
              </div>
            </div>

            {matchingQuestions.length === 0 ? (
              <p className="text-[15px] text-[#0B1930] bg-[#FAF2E1] border border-[#E5A83B] rounded-xl p-4 font-medium">
                No questions match this exact filter combination. Switch Difficulty or Source Mode back to All to expand your pool.
              </p>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleLaunch}
                  className="w-full min-h-[50px] px-5 py-3 bg-[#087F8C] hover:bg-[#066570] text-white font-extrabold text-base rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Start Practice ({effectiveCount} Qs)</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    downloadQuestionPackPdf(
                      activeSubject ? `${activeSubject.name} Study Pack` : 'DMLT Topic Practice Pack',
                      `${matchingQuestions.length} Verified Questions · Odisha DMLT 2022 Syllabus`,
                      matchingQuestions,
                      true,
                    )
                  }
                  className="w-full min-h-[46px] px-4 py-2.5 bg-white/10 hover:bg-white/18 text-white border border-white/20 font-bold text-[15px] rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-[#E5A83B]" />
                  <span>Download Topic PDF</span>
                </button>
              </div>
            )}
          </aside>
        </section>

        {/* Odisha Govt DMLT Revised 2022 Syllabus Reference Accordion */}
        <section className="bg-[#F5F1E9] border border-[#E2D6C0] rounded-2xl overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => setSyllabusOpen((prev) => !prev)}
            className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-[#EFE8DA] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-[#142B49] text-[#E5A83B] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-[#142B49]">
                  Official Odisha Govt. DMLT Syllabus (Revised 2022) — Curriculum Map
                </h2>
                <p className="text-sm text-[#4D627A]">
                  Health & Family Welfare Dept., Govt. of Odisha · Total 1000 Marks (1st Year 5 Papers + 2nd Year 3 Papers)
                </p>
              </div>
            </div>
            {syllabusOpen ? (
              <ChevronUp className="w-5 h-5 text-[#142B49]" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#142B49]" />
            )}
          </button>

          {syllabusOpen && (
            <div className="px-6 pb-6 pt-4 bg-white border-t border-[#E2D6C0] grid grid-cols-1 md:grid-cols-2 gap-6 text-[15px]">
              <div className="space-y-3">
                <h3 className="font-extrabold text-[#087F8C]">1st Year Papers (500 Marks)</h3>
                <ul className="space-y-2.5 text-[#1E334D]">
                  <li>
                    <strong>Paper-I (100 Marks):</strong> Section-A Anatomy (50) & Section-B Physiology (50)
                  </li>
                  <li>
                    <strong>Paper-II (100 Marks):</strong> Community Medicine & BMW (35), Statistics (5), Computer (20), Pharmacology (40)
                  </li>
                  <li>
                    <strong>Paper-III (100 Marks):</strong> Pathology — Lab Wares, Instruments, Safety, Clinical Hematology, Bleeding Disorders, Urine, CSF & Semen + 25 Practicals
                  </li>
                  <li>
                    <strong>Paper-IV (100 Marks):</strong> Microbiology — General Bacteriology, Sterilization, Systemic Bacteriology, Clinical Microbiology & Staining Practicals
                  </li>
                  <li>
                    <strong>Paper-V (100 Marks):</strong> Biochemistry — Carbohydrates, Proteins, Fats, Vitamins, Enzymes, Buffers, Minerals & Nucleic Acids
                  </li>
                </ul>
              </div>
              <div className="space-y-3">
                <h3 className="font-extrabold text-[#4169D8]">2nd Year Papers (500 Marks)</h3>
                <ul className="space-y-2.5 text-[#1E334D]">
                  <li>
                    <strong>Paper-I Pathology (200 Marks):</strong> Immunohematology & Blood Banking (ABO, Rh, Coombs, Crossmatch, Components), Histopathology, Cytology (Pap, FNAC, LBC), Museum (Kaiserling), Autopsy, IHC/PCR/FISH
                  </li>
                  <li>
                    <strong>Paper-II Microbiology (200 Marks):</strong> Immunology & Serology (Widal, VDRL, ELISA, Latex, Mantoux/Casoni), Parasitology (Malaria, Filariasis, Protozoa, Helminths), Virology, Mycology & Animal Care
                  </li>
                  <li>
                    <strong>Paper-III Biochemistry (100 Marks):</strong> Glucose Homeostasis, DM, HbA1c, Organ Function Tests (Thyroid, Renal, Liver, Gastric, Pancreatic), CSF Biochemistry, Electrolytes & Lab QC
                  </li>
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
