export type DifficultyLevel =
  | 'Beginner'
  | 'Easy'
  | 'Moderate'
  | 'Difficult'
  | 'Advanced'
  | 'Government Exam Level'
  | 'Exam Level';

export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  'Beginner',
  'Easy',
  'Moderate',
  'Difficult',
  'Advanced',
  'Government Exam Level',
];

export type QuestionCategory =
  | 'verified_pyq'
  | 'practice_exam_level'
  | 'frequently_tested'
  | 'practical_viva'
  | 'image_based';

export type VerificationStatus =
  | 'Official Paper Verified'
  | 'Official Answer Key Verified'
  | 'Reconstructed PYQ — Verified Concept'
  | 'Original Practice Question'
  | 'Frequently Tested Concept'
  | 'Pending Admin Review';

export type TestMode =
  | 'full_mock'
  | 'subject_practice'
  | 'topic_practice'
  | 'pyq_test'
  | 'daily_20'
  | 'wrong_retry'
  | 'bookmark_retry';

export interface SubjectDefinition {
  id: string;
  code: string;
  name: string;
  shortName: string;
  dmltYear: '1st Year' | '2nd Year' | 'Both Years' | 'Competitive General';
  odishaPaperRef: string;
  description: string;
  topics: string[];
}

export interface QuestionItem {
  id: string;
  subjectId: string;
  topic: string;
  subtopic?: string;
  syllabusRef: string;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  distractorNotes: string;
  examTip: string;
  difficulty: DifficultyLevel;
  category: QuestionCategory;
  verificationStatus: VerificationStatus;
  approvalState?: 'approved' | 'pending' | 'rejected';
  examAuthority?: string;
  recruitmentPost?: string;
  examYear?: number;
  examDate?: string;
  shiftOrSet?: string;
  originalQuestionNo?: string;
  sourceReference: string;
  sourceUrl?: string;
  imageUrl?: string;
  imageCaption?: string;
  isManaged?: boolean;
  /** True for verbatim official PYQ papers whose original option order must not be rearranged */
  preserveOptionOrder?: boolean;
  /** Runtime mapping [displayedIdx -> canonicalIdx] when options are balanced/shuffled for a live session */
  originalOptionOrder?: [number, number, number, number];
  /** Optional admin edit/audit correction note */
  correctionNote?: string;
}

export interface ExamSectionWeight {
  label: string;
  subjectIds: string[];
  officialQuestionCount: number;
}

export interface ExaminationBlueprint {
  id: string;
  authority: string;
  shortCode: string;
  postName: string;
  governmentType:
    | 'Central Government'
    | 'State Government (Odisha)'
    | 'State Government (Delhi)'
    | 'Central Autonomous'
    | 'Central Railways';
  patternYear: string;
  examHeldDate?: string;
  totalOfficialQuestions: number;
  maxMarks: number;
  durationMinutes: number;
  marksPerQuestion: number;
  negativeMarking: number;
  eligibility: string;
  qualification: string;
  registrationRequirement: string;
  ageLimit: string;
  officialPortalUrl: string;
  officialNotificationUrl: string;
  answerKeyNoticeUrl?: string;
  lastVerifiedDate: string;
  patternNote: string;
  sections: ExamSectionWeight[];
}

export interface GovtJobPortalEntry {
  id: string;
  organization: string;
  postTitle: string;
  stateOrRegion: string;
  governmentLevel: 'Central Government' | 'State Government';
  employmentType: 'Permanent Govt Post' | 'Contractual (NHM / Project)' | 'Autonomous Institute';
  qualification: string;
  registrationRequired: string;
  ageCriteria: string;
  recruitmentStatus: 'Official Portal — Check Latest Notice' | 'Annual / Cyclic Recruitment';
  officialPortalUrl: string;
  notificationRefUrl: string;
  lastVerifiedDate: string;
  notes: string;
}

export type QuestionPaletteState =
  | 'not_visited'
  | 'not_answered'
  | 'answered'
  | 'marked_review'
  | 'answered_marked';

export interface ActiveTestSession {
  sessionId: string;
  examId: string;
  title: string;
  subtitle: string;
  mode: TestMode;
  questions: QuestionItem[];
  durationMinutes: number;
  marksPerQuestion: number;
  negativeMarking: number;
  startedAtMs: number;
  remainingSec: number;
  currentIndex: number;
  answers: Record<string, number>;
  markedForReview: string[];
  visitedIds: string[];
  blueprintNote?: string;
  /** Whether the student has confirmed the pre-exam instruction screen */
  instructionsConfirmed?: boolean;
}

export interface SubjectPerformance {
  subjectId: string;
  subjectName: string;
  total: number;
  attempted: number;
  correct: number;
  wrong: number;
  accuracy: number;
  weakTopics: string[];
}

export interface TopicPerformance {
  subjectId: string;
  subjectName: string;
  topic: string;
  total: number;
  attempted: number;
  correct: number;
  wrong: number;
  accuracy: number;
}

export interface TestAttemptRecord {
  id: string;
  userId?: string;
  examId: string;
  title: string;
  mode: TestMode;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  score: number;
  maxScore: number;
  negativeMarks: number;
  accuracy: number;
  timeSpentSec: number;
  questionIds: string[];
  answers: Record<string, number>;
  subjectStats: Record<string, SubjectPerformance>;
  weakestSubject: string;
  strongestSubject: string;
  createdAt: string;
}

export interface BookmarkRecord {
  questionId: string;
  subjectId: string;
  topic: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface MistakeNotebookItem {
  questionId: string;
  subjectId: string;
  topic: string;
  wrongCount: number;
  lastSelectedIndex: number;
  mastered: boolean;
  updatedAt: string;
}

export interface QuestionFlagRecord {
  id: string;
  userId: string;
  questionId: string;
  reason: string;
  status: 'open' | 'reviewed' | 'resolved';
  createdAt: string;
}

export type AppView =
  | 'home'
  | 'mocks'
  | 'pyqs'
  | 'practice'
  | 'revision'
  | 'jobs'
  | 'exam'
  | 'results'
  | 'admin';
