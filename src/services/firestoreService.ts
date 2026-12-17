import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type {
  BookmarkRecord,
  MistakeNotebookItem,
  QuestionFlagRecord,
  QuestionItem,
  TestAttemptRecord,
} from '../types/exam';

const clampStr = (val: string | undefined, max: number): string => {
  if (!val) return '';
  return val.trim().slice(0, max);
};

export interface StudentProfileDoc {
  uid: string;
  displayName: string;
  email: string;
  targetExam: string;
  stateName: string;
  streakDays: number;
  lastActiveDate: string;
  seenQuestionIds: string[];
}

export async function checkIsAdminUser(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (email && email.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase() && emailVerified) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function syncUserProfile(
  uid: string,
  displayName: string,
  email: string,
): Promise<StudentProfileDoc> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const today = new Date().toISOString().slice(0, 10);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as Partial<StudentProfileDoc>;
      let streakDays = typeof data.streakDays === 'number' ? data.streakDays : 1;
      const prevDate = data.lastActiveDate || '';
      if (prevDate && prevDate !== today) {
        const diffDays = Math.round(
          (new Date(today).getTime() - new Date(prevDate).getTime()) / (1000 * 60 * 60 * 24),
        );
        streakDays = diffDays === 1 ? streakDays + 1 : 1;
        await updateDoc(ref, {
          streakDays,
          lastActiveDate: today,
          updatedAt: serverTimestamp(),
        });
      }
      return {
        uid,
        displayName: data.displayName || displayName || 'DMLT Aspirant',
        email: data.email || email,
        targetExam: data.targetExam || 'OSSSC Laboratory Technician',
        stateName: data.stateName || 'Odisha',
        streakDays,
        lastActiveDate: today,
        seenQuestionIds: Array.isArray(data.seenQuestionIds) ? data.seenQuestionIds : [],
      };
    }

    const newProfile = {
      uid,
      displayName: clampStr(displayName || 'DMLT Aspirant', 120),
      email: clampStr(email, 200),
      targetExam: 'OSSSC Laboratory Technician',
      stateName: 'Odisha',
      streakDays: 1,
      lastActiveDate: today,
      seenQuestionIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newProfile);
    return {
      uid,
      displayName: newProfile.displayName,
      email: newProfile.email,
      targetExam: newProfile.targetExam,
      stateName: newProfile.stateName,
      streakDays: 1,
      lastActiveDate: today,
      seenQuestionIds: [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateSeenQuestionIds(uid: string, mergedIds: string[]): Promise<void> {
  const path = `users/${uid}`;
  try {
    // Keep strictly bounded to last 500 question IDs per Firestore blueprint limits
    const bounded = Array.from(new Set(mergedIds)).slice(-500);
    await updateDoc(doc(db, 'users', uid), {
      seenQuestionIds: bounded,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveTestAttempt(uid: string, attempt: TestAttemptRecord): Promise<void> {
  const path = `users/${uid}/attempts/${attempt.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'attempts', attempt.id), {
      userId: uid,
      examId: clampStr(attempt.examId, 80),
      title: clampStr(attempt.title, 160),
      mode: attempt.mode,
      totalQuestions: attempt.totalQuestions,
      attemptedCount: attempt.attemptedCount,
      correctCount: attempt.correctCount,
      wrongCount: attempt.wrongCount,
      unansweredCount: attempt.unansweredCount,
      score: attempt.score,
      maxScore: attempt.maxScore,
      negativeMarks: attempt.negativeMarks,
      accuracy: attempt.accuracy,
      timeSpentSec: attempt.timeSpentSec,
      questionIds: attempt.questionIds.slice(0, 200),
      answers: attempt.answers,
      subjectStats: attempt.subjectStats,
      weakestSubject: clampStr(attempt.weakestSubject, 100),
      strongestSubject: clampStr(attempt.strongestSubject, 100),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadUserAttempts(uid: string): Promise<TestAttemptRecord[]> {
  const path = `users/${uid}/attempts`;
  try {
    const q = query(collection(db, 'users', uid, 'attempts'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
      return {
        id: d.id,
        userId: data.userId,
        examId: data.examId,
        title: data.title,
        mode: data.mode,
        totalQuestions: data.totalQuestions ?? 0,
        attemptedCount: data.attemptedCount ?? 0,
        correctCount: data.correctCount ?? 0,
        wrongCount: data.wrongCount ?? 0,
        unansweredCount: data.unansweredCount ?? 0,
        score: data.score ?? 0,
        maxScore: data.maxScore ?? 0,
        negativeMarks: data.negativeMarks ?? 0,
        accuracy: data.accuracy ?? 0,
        timeSpentSec: data.timeSpentSec ?? 0,
        questionIds: Array.isArray(data.questionIds) ? data.questionIds : [],
        answers: data.answers || {},
        subjectStats: data.subjectStats || {},
        weakestSubject: data.weakestSubject || 'None yet',
        strongestSubject: data.strongestSubject || 'None yet',
        createdAt: ts,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadUserBookmarks(uid: string): Promise<BookmarkRecord[]> {
  const path = `users/${uid}/bookmarks`;
  try {
    const q = query(collection(db, 'users', uid, 'bookmarks'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        questionId: data.questionId || d.id,
        subjectId: data.subjectId || 'hematology',
        topic: data.topic || '',
        note: data.note || '',
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertBookmark(
  uid: string,
  question: QuestionItem,
  note: string,
  isExisting: boolean,
): Promise<void> {
  const path = `users/${uid}/bookmarks/${question.id}`;
  const ref = doc(db, 'users', uid, 'bookmarks', question.id);
  try {
    if (isExisting) {
      await updateDoc(ref, {
        note: clampStr(note, 1000),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        questionId: question.id,
        subjectId: clampStr(question.subjectId, 80),
        topic: clampStr(question.topic, 120),
        note: clampStr(note, 1000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeBookmark(uid: string, questionId: string): Promise<void> {
  const path = `users/${uid}/bookmarks/${questionId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bookmarks', questionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadUserMistakes(uid: string): Promise<MistakeNotebookItem[]> {
  const path = `users/${uid}/mistakes`;
  try {
    const q = query(collection(db, 'users', uid, 'mistakes'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        questionId: data.questionId || d.id,
        subjectId: data.subjectId || 'hematology',
        topic: data.topic || '',
        wrongCount: data.wrongCount ?? 1,
        lastSelectedIndex: data.lastSelectedIndex ?? 0,
        mastered: Boolean(data.mastered),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordMistakeItem(
  uid: string,
  question: QuestionItem,
  selectedIndex: number,
  existingWrongCount: number,
): Promise<void> {
  const path = `users/${uid}/mistakes/${question.id}`;
  const ref = doc(db, 'users', uid, 'mistakes', question.id);
  try {
    if (existingWrongCount > 0) {
      await updateDoc(ref, {
        wrongCount: existingWrongCount + 1,
        lastSelectedIndex: selectedIndex,
        mastered: false,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        questionId: question.id,
        subjectId: clampStr(question.subjectId, 80),
        topic: clampStr(question.topic, 120),
        wrongCount: 1,
        lastSelectedIndex: selectedIndex,
        mastered: false,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleMistakeMastered(
  uid: string,
  questionId: string,
  mastered: boolean,
): Promise<void> {
  const path = `users/${uid}/mistakes/${questionId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'mistakes', questionId), {
      mastered,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadApprovedManagedQuestions(): Promise<QuestionItem[]> {
  const path = 'questions';
  try {
    const q = query(
      collection(db, 'questions'),
      where('approvalState', '==', 'approved'),
      limit(300),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        subjectId: data.subjectId,
        topic: data.topic,
        subtopic: data.subtopic || undefined,
        syllabusRef: data.syllabusRef || 'Admin Verified Entry',
        questionText: data.questionText,
        options: data.options as [string, string, string, string],
        correctIndex: data.correctIndex as 0 | 1 | 2 | 3,
        explanation: data.explanation,
        distractorNotes: data.distractorNotes || '',
        examTip: data.examTip || '',
        difficulty: data.difficulty,
        category: data.category,
        verificationStatus: data.verificationStatus,
        approvalState: data.approvalState,
        examAuthority: data.examAuthority || undefined,
        recruitmentPost: data.recruitmentPost || undefined,
        examYear: typeof data.examYear === 'number' ? data.examYear : undefined,
        examDate: data.examDate || undefined,
        originalQuestionNo: data.originalQuestionNo || undefined,
        sourceReference: data.sourceReference || 'Admin Verified Source',
        sourceUrl: data.sourceUrl || undefined,
        correctionNote: data.correctionNote || undefined,
        isManaged: true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadAllManagedQuestionsAdmin(): Promise<QuestionItem[]> {
  const path = 'questions';
  try {
    const q = query(collection(db, 'questions'), limit(300));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        subjectId: data.subjectId,
        topic: data.topic,
        subtopic: data.subtopic || undefined,
        syllabusRef: data.syllabusRef || 'Admin Entry',
        questionText: data.questionText,
        options: data.options as [string, string, string, string],
        correctIndex: data.correctIndex as 0 | 1 | 2 | 3,
        explanation: data.explanation,
        distractorNotes: data.distractorNotes || '',
        examTip: data.examTip || '',
        difficulty: data.difficulty,
        category: data.category,
        verificationStatus: data.verificationStatus,
        approvalState: data.approvalState,
        examAuthority: data.examAuthority || undefined,
        recruitmentPost: data.recruitmentPost || undefined,
        examYear: typeof data.examYear === 'number' ? data.examYear : undefined,
        examDate: data.examDate || undefined,
        originalQuestionNo: data.originalQuestionNo || undefined,
        sourceReference: data.sourceReference || 'Admin Uploaded Source',
        sourceUrl: data.sourceUrl || undefined,
        correctionNote: data.correctionNote || undefined,
        isManaged: true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createManagedQuestion(uid: string, q: Omit<QuestionItem, 'id' | 'isManaged'>): Promise<string> {
  const newId = `adm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `questions/${newId}`;
  try {
    await setDoc(doc(db, 'questions', newId), {
      id: newId,
      subjectId: clampStr(q.subjectId, 80),
      topic: clampStr(q.topic, 140),
      subtopic: clampStr(q.subtopic || '', 140),
      syllabusRef: clampStr(q.syllabusRef || 'Verified DMLT Syllabus', 180),
      questionText: clampStr(q.questionText, 1200),
      options: q.options.map((o) => clampStr(o, 400)),
      correctIndex: q.correctIndex,
      explanation: clampStr(q.explanation, 2000),
      distractorNotes: clampStr(q.distractorNotes || '', 1000),
      examTip: clampStr(q.examTip || '', 500),
      difficulty: q.difficulty,
      category: q.category,
      verificationStatus: q.verificationStatus,
      approvalState: q.approvalState || 'approved',
      examAuthority: clampStr(q.examAuthority || '', 80),
      recruitmentPost: clampStr(q.recruitmentPost || '', 120),
      examYear: typeof q.examYear === 'number' ? q.examYear : 0,
      examDate: clampStr(q.examDate || '', 60),
      originalQuestionNo: clampStr(q.originalQuestionNo || '', 40),
      sourceReference: clampStr(q.sourceReference || 'Admin Verified', 300),
      sourceUrl: clampStr(q.sourceUrl || '', 300),
      correctionNote: clampStr(q.correctionNote || '', 500),
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateManagedQuestionStatus(
  questionId: string,
  approvalState: 'approved' | 'pending' | 'rejected',
  verificationStatus: QuestionItem['verificationStatus'],
): Promise<void> {
  const path = `questions/${questionId}`;
  try {
    await updateDoc(doc(db, 'questions', questionId), {
      approvalState,
      verificationStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateManagedQuestionContent(
  questionId: string,
  updates: Partial<
    Pick<
      QuestionItem,
      | 'questionText'
      | 'options'
      | 'correctIndex'
      | 'explanation'
      | 'distractorNotes'
      | 'examTip'
      | 'difficulty'
      | 'verificationStatus'
      | 'approvalState'
      | 'subtopic'
      | 'correctionNote'
    >
  >,
): Promise<void> {
  const path = `questions/${questionId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.questionText !== undefined) payload.questionText = clampStr(updates.questionText, 1200);
    if (updates.options !== undefined) payload.options = updates.options.map((o) => clampStr(o, 400));
    if (updates.correctIndex !== undefined) payload.correctIndex = updates.correctIndex;
    if (updates.explanation !== undefined) payload.explanation = clampStr(updates.explanation, 2000);
    if (updates.distractorNotes !== undefined) payload.distractorNotes = clampStr(updates.distractorNotes, 1000);
    if (updates.examTip !== undefined) payload.examTip = clampStr(updates.examTip, 500);
    if (updates.difficulty !== undefined) payload.difficulty = updates.difficulty;
    if (updates.verificationStatus !== undefined) payload.verificationStatus = updates.verificationStatus;
    if (updates.approvalState !== undefined) payload.approvalState = updates.approvalState;
    if (updates.subtopic !== undefined) payload.subtopic = clampStr(updates.subtopic, 140);
    if (updates.correctionNote !== undefined) payload.correctionNote = clampStr(updates.correctionNote, 500);

    await updateDoc(doc(db, 'questions', questionId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteManagedQuestion(questionId: string): Promise<void> {
  const path = `questions/${questionId}`;
  try {
    await deleteDoc(doc(db, 'questions', questionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitQuestionFlag(uid: string, questionId: string, reason: string): Promise<void> {
  const path = 'questionFlags';
  try {
    await addDoc(collection(db, 'questionFlags'), {
      userId: uid,
      questionId: clampStr(questionId, 100),
      reason: clampStr(reason, 500),
      status: 'open',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadQuestionFlagsAdmin(): Promise<QuestionFlagRecord[]> {
  const path = 'questionFlags';
  try {
    const q = query(collection(db, 'questionFlags'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: data.userId,
        questionId: data.questionId,
        reason: data.reason,
        status: data.status || 'open',
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function resolveQuestionFlagAdmin(flagId: string, status: 'reviewed' | 'resolved'): Promise<void> {
  const path = `questionFlags/${flagId}`;
  try {
    await updateDoc(doc(db, 'questionFlags', flagId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
