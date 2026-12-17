import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BellRing,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  Grid,
  Pause,
  Play,
  Send,
  ShieldCheck,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { normalizeDifficulty } from '../data/questionBank';
import { SUBJECT_MAP } from '../data/syllabus';
import type { ActiveTestSession, QuestionItem, QuestionPaletteState } from '../types/exam';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

interface ExamInterfaceProps {
  session: ActiveTestSession;
  onUpdateSession: (updater: (prev: ActiveTestSession) => ActiveTestSession) => void;
  onSubmitSession: (finalSession: ActiveTestSession) => void;
  onExitSession: () => void;
  bookmarkedIds: Set<string>;
  onToggleBookmark: (q: QuestionItem) => void;
}

export const ExamInterface: React.FC<ExamInterfaceProps> = ({
  session,
  onUpdateSession,
  onSubmitSession,
  onExitSession,
  bookmarkedIds,
  onToggleBookmark,
}) => {
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = React.useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = React.useState(false);
  const [imgErrorId, setImgErrorId] = React.useState<string | null>(null);

  const isStarted = session.instructionsConfirmed !== false;

  // Web Speech API state for hands-free mobile listening
  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';
  const [speechState, setSpeechState] = React.useState<'idle' | 'speaking' | 'paused'>('idle');
  const [speechRate, setSpeechRate] = React.useState<0.85 | 1 | 1.25>(1);
  const [autoReadNext, setAutoReadNext] = React.useState<boolean>(false);
  const [activeSegment, setActiveSegment] = React.useState<'question' | number | null>(null);
  const [preferredVoice, setPreferredVoice] = React.useState<SpeechSynthesisVoice | null>(null);
  const speechRunIdRef = React.useRef(0);
  const resumeFromIndexRef = React.useRef(0);

  // 5-minute remaining visual & Web Audio warning alert state
  const [fiveMinAlertDismissed, setFiveMinAlertDismissed] = React.useState(false);
  const [fiveMinAudioMuted, setFiveMinAudioMuted] = React.useState(false);
  const fiveMinAlertTriggeredRef = React.useRef<string | null>(null);

  const sessionRef = React.useRef(session);
  sessionRef.current = session;

  // Synthesize a clear 3-tone chime via Web Audio API
  const playFiveMinuteWarningChime = React.useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const notes = [880, 1046.5, 880];
      const now = ctx.currentTime;
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.22);

        const start = now + i * 0.22;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.21);
      });
      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 950);
    } catch {
      // Ignore autoplay restriction or unsupported audio hardware cleanly
    }
  }, []);

  // Resolve preferred Indian English or English voice
  React.useEffect(() => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;
    const pickVoice = () => {
      const voices = synth.getVoices();
      if (!voices.length) return;
      const inVoice =
        voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (inVoice) setPreferredVoice(inVoice);
    };
    pickVoice();
    synth.addEventListener?.('voiceschanged', pickVoice);
    return () => {
      synth.removeEventListener?.('voiceschanged', pickVoice);
    };
  }, [speechSupported]);

  const stopSpeech = React.useCallback(() => {
    speechRunIdRef.current += 1;
    resumeFromIndexRef.current = 0;
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeechState('idle');
    setActiveSegment(null);
  }, [speechSupported]);

  React.useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  // Live 1-second countdown timer — PAUSED until Pre-Exam Instructions are confirmed!
  React.useEffect(() => {
    if (!isStarted) return;
    const timer = window.setInterval(() => {
      onUpdateSession((prev) => {
        if (prev.instructionsConfirmed === false) return prev;
        if (prev.remainingSec <= 1) {
          window.clearInterval(timer);
          return { ...prev, remainingSec: 0 };
        }
        return { ...prev, remainingSec: prev.remainingSec - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isStarted, onUpdateSession]);

  React.useEffect(() => {
    if (isStarted && session.remainingSec === 0) {
      stopSpeech();
      onSubmitSession(sessionRef.current);
    }
  }, [isStarted, session.remainingSec, onSubmitSession, stopSpeech]);

  // Fire 5-minute remaining visual & audio warning once per active started session
  React.useEffect(() => {
    if (
      isStarted &&
      session.remainingSec <= 300 &&
      session.remainingSec > 0 &&
      fiveMinAlertTriggeredRef.current !== session.sessionId
    ) {
      fiveMinAlertTriggeredRef.current = session.sessionId;
      setFiveMinAlertDismissed(false);
      if (!fiveMinAudioMuted) {
        playFiveMinuteWarningChime();
      }
    }
  }, [isStarted, session.remainingSec, session.sessionId, fiveMinAudioMuted, playFiveMinuteWarningChime]);

  const currentQuestion = session.questions[session.currentIndex];

  const speakCurrentQuestion = React.useCallback(
    (q: QuestionItem, qNumber: number, rateOverride?: number, startSegIndex = 0) => {
      if (!speechSupported) return;
      const synth = window.speechSynthesis;
      speechRunIdRef.current += 1;
      const runId = speechRunIdRef.current;
      synth.cancel();

      const segments: Array<{ key: 'question' | number; text: string }> = [
        { key: 'question', text: `Question ${qNumber}. ${q.questionText}` },
        ...q.options.map((opt, idx) => ({
          key: idx as number,
          text: `Option ${LETTERS[idx]}. ${opt}`,
        })),
      ];

      const effectiveRate = rateOverride ?? speechRate;
      const slice = segments.slice(Math.max(0, startSegIndex));
      if (slice.length === 0) {
        setSpeechState('idle');
        setActiveSegment(null);
        return;
      }

      setSpeechState('speaking');
      setActiveSegment(slice[0].key);

      slice.forEach((seg, offset) => {
        const segIdx = startSegIndex + offset;
        const utter = new SpeechSynthesisUtterance(seg.text);
        utter.rate = effectiveRate;
        utter.lang = preferredVoice?.lang || 'en-IN';
        if (preferredVoice) utter.voice = preferredVoice;

        utter.onstart = () => {
          if (speechRunIdRef.current !== runId) return;
          resumeFromIndexRef.current = segIdx;
          setSpeechState('speaking');
          setActiveSegment(seg.key);
        };

        utter.onend = () => {
          if (speechRunIdRef.current !== runId) return;
          if (offset === slice.length - 1) {
            resumeFromIndexRef.current = 0;
            setSpeechState('idle');
            setActiveSegment(null);
          }
        };

        utter.onerror = () => {
          if (speechRunIdRef.current !== runId) return;
          setSpeechState('idle');
          setActiveSegment(null);
        };

        synth.speak(utter);
      });
    },
    [speechSupported, speechRate, preferredVoice],
  );

  React.useEffect(() => {
    if (!isStarted || !currentQuestion) return;
    if (autoReadNext && speechSupported) {
      speakCurrentQuestion(currentQuestion, session.currentIndex + 1);
    } else {
      stopSpeech();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.currentIndex, isStarted]);

  const getQuestionState = (q: QuestionItem): QuestionPaletteState => {
    const answered = session.answers[q.id] !== undefined;
    const marked = session.markedForReview.includes(q.id);
    const visited = session.visitedIds.includes(q.id);
    if (answered && marked) return 'answered_marked';
    if (marked) return 'marked_review';
    if (answered) return 'answered';
    if (visited) return 'not_answered';
    return 'not_visited';
  };

  const counts = React.useMemo(() => {
    let answered = 0;
    let notAnswered = 0;
    let notVisited = 0;
    let marked = 0;
    let answeredMarked = 0;
    for (const q of session.questions) {
      const st = getQuestionState(q);
      if (st === 'answered') answered++;
      else if (st === 'not_answered') notAnswered++;
      else if (st === 'not_visited') notVisited++;
      else if (st === 'marked_review') marked++;
      else if (st === 'answered_marked') answeredMarked++;
    }
    return {
      answered,
      notAnswered,
      notVisited,
      marked,
      answeredMarked,
      totalAnswered: answered + answeredMarked,
    };
  }, [session]);

  if (!currentQuestion) return null;

  // =========================================================================
  // STAGE 1: PRE-EXAM INSTRUCTION SCREEN (Timer paused until student confirms)
  // =========================================================================
  if (!isStarted) {
    const totalMarks = session.questions.length * session.marksPerQuestion;
    const distinctSubjects = new Set(session.questions.map((q) => q.subjectId)).size;

    return (
      <div className="min-h-screen bg-[#EAF1FA] text-[#172B40] flex flex-col">
        <header className="bg-gradient-to-r from-[#0B1930] via-[#142B49] to-[#234894] text-white border-b border-white/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onExitSession}
              className="min-h-[42px] px-3.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/22 text-white text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <p className="text-xs sm:text-sm font-mono font-bold text-[#7CE4EE] tracking-wide">
              LABEXAM PRO · CBT EXAMINATION BRIEFING
            </p>
          </div>
        </header>

        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-10">
          <div className="bg-white border border-[#D4E2F1] shadow-[0_14px_34px_rgba(11,25,48,0.08)] rounded-2xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-[#087F8C] via-[#4169D8] to-[#16845D]" />
            <div className="p-6 sm:p-8 space-y-7">
              <div className="pb-5 border-b border-[#E5EEF7]">
                <p className="text-sm font-bold text-[#087F8C] mb-1">
                  Read Instructions Carefully Before Starting
                </p>
                <h1 className="text-[26px] sm:text-[32px] font-extrabold text-[#142B49] leading-tight">
                  {session.title}
                </h1>
                <p className="text-base text-[#526579] mt-1.5">{session.subtitle}</p>
              </div>

              {/* Key Exam Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-xl bg-[#EAF1FA] border border-[#C8DAEE]">
                  <p className="text-xs font-bold text-[#2F4E75]">Total Questions</p>
                  <p className="text-2xl font-extrabold font-mono tabular-nums text-[#142B49] mt-1">
                    {session.questions.length}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#E6F4F6] border border-[#BFE2E7]">
                  <p className="text-xs font-bold text-[#076670]">Total Marks</p>
                  <p className="text-2xl font-extrabold font-mono tabular-nums text-[#087F8C] mt-1">
                    {totalMarks}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#E6F4ED] border border-[#BEE3CE]">
                  <p className="text-xs font-bold text-[#126B4B]">Duration</p>
                  <p className="text-2xl font-extrabold font-mono tabular-nums text-[#16845D] mt-1">
                    {session.durationMinutes} min
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F5F1E9] border border-[#E5D7BE]">
                  <p className="text-xs font-bold text-[#8A5D12]">Marking Scheme</p>
                  <p className="text-xl font-extrabold font-mono tabular-nums text-[#142B49] mt-1">
                    +{session.marksPerQuestion} /{' '}
                    {session.negativeMarking > 0 ? `-${session.negativeMarking}` : '0'}
                  </p>
                </div>
              </div>

              {session.blueprintNote && (
                <div className="p-4 rounded-xl bg-[#E6F4ED] border border-[#16845D]/35 text-[15px] text-[#142B49]">
                  {session.blueprintNote}
                </div>
              )}

              {/* Official CBT Rules */}
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-[#142B49] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#087F8C]" />
                  <span>General Examination Instructions</span>
                </h2>
                <ul className="space-y-2.5 text-base text-[#172B40] leading-relaxed list-disc pl-5">
                  <li>
                    The countdown timer starts only after you click <strong>I am ready to begin</strong> below. When time reaches <span className="font-mono font-semibold">00:00</span>, your paper auto-submits.
                  </li>
                  <li>
                    Each correct answer awards <strong>+{session.marksPerQuestion} mark</strong>.{' '}
                    {session.negativeMarking > 0 ? (
                      <>
                        Each incorrect answer deducts <strong>-{session.negativeMarking} mark</strong>. Unanswered questions carry 0 marks.
                      </>
                    ) : (
                      <>There is <strong>no negative marking</strong> for incorrect answers in this examination.</>
                    )}
                  </li>
                  <li>
                    Correct answers and explanations remain strictly hidden during the test and appear immediately upon submission along with subject/topic analytics and A4 PDF downloads.
                  </li>
                  <li>
                    This session spans <strong>{distinctSubjects} DMLT subject{distinctSubjects > 1 ? 's' : ''}</strong> with balanced A/B/C/D answer positions and automatic mobile refresh protection.
                  </li>
                  <li>
                    A visual & audio chime alert triggers when <strong>5 minutes remain</strong>, and hands-free <strong>Listen Aloud</strong> narration is available inside the exam header.
                  </li>
                </ul>
              </div>

              {/* 5-State Palette Color Legend */}
              <div className="p-5 rounded-xl bg-[#F2F5F9] border border-[#D4E2F1]">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#526579] mb-3">
                  Question Palette Status Guide
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm font-medium text-[#172B40]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-[#16845D] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span>Answered</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-[#FDF2EE] border border-[#E77960] text-[#B8432A] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span>Not Answered</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-[#E5A83B] text-[#0B1930] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span>Marked for Review</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-[#4169D8] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      4
                    </span>
                    <span>Answered & Marked</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-white border border-[#C8D8EA] text-[#526579] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      5
                    </span>
                    <span>Not Visited</span>
                  </div>
                </div>
              </div>

              {/* Begin CTA */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSession((prev) => ({
                      ...prev,
                      instructionsConfirmed: true,
                      startedAtMs: Date.now(),
                    }))
                  }
                  className="flex-1 min-h-[54px] px-7 py-3.5 bg-[#087F8C] hover:bg-[#066974] text-white font-bold text-lg rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>I am ready to begin</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={onExitSession}
                  className="min-h-[54px] px-6 py-3.5 bg-white hover:bg-[#EAF1FA] border border-[#C8D8EA] text-[#142B49] font-bold text-base rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // STAGE 2: ACTIVE CBT EXAMINATION INTERFACE
  // =========================================================================
  const handleTogglePlayPause = () => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;
    if (speechState === 'speaking') {
      if (synth.speaking) {
        speechRunIdRef.current += 1;
        synth.cancel();
      }
      setSpeechState('paused');
    } else if (speechState === 'paused') {
      speakCurrentQuestion(
        currentQuestion,
        session.currentIndex + 1,
        speechRate,
        resumeFromIndexRef.current,
      );
    } else {
      speakCurrentQuestion(currentQuestion, session.currentIndex + 1);
    }
  };

  const handleChangeSpeechRate = (nextRate: 0.85 | 1 | 1.25) => {
    setSpeechRate(nextRate);
    if (speechState === 'speaking') {
      speakCurrentQuestion(
        currentQuestion,
        session.currentIndex + 1,
        nextRate,
        resumeFromIndexRef.current,
      );
    }
  };

  const handleToggleAutoRead = () => {
    const next = !autoReadNext;
    setAutoReadNext(next);
    if (next && speechState === 'idle') {
      speakCurrentQuestion(currentQuestion, session.currentIndex + 1);
    }
  };

  const selectedOption = session.answers[currentQuestion.id];
  const isMarked = session.markedForReview.includes(currentQuestion.id);
  const isBookmarked = bookmarkedIds.has(currentQuestion.id);
  const subjectName = SUBJECT_MAP[currentQuestion.subjectId]?.name || currentQuestion.subjectId;

  const formatTimer = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const jumpToQuestion = (idx: number) => {
    const target = session.questions[idx];
    if (!target) return;
    onUpdateSession((prev) => ({
      ...prev,
      currentIndex: idx,
      visitedIds: prev.visitedIds.includes(target.id)
        ? prev.visitedIds
        : [...prev.visitedIds, target.id],
    }));
    setPaletteOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOption = (optionIndex: number) => {
    onUpdateSession((prev) => ({
      ...prev,
      answers: { ...prev.answers, [currentQuestion.id]: optionIndex },
    }));
  };

  const handleClearResponse = () => {
    onUpdateSession((prev) => {
      const nextAnswers = { ...prev.answers };
      delete nextAnswers[currentQuestion.id];
      return { ...prev, answers: nextAnswers };
    });
  };

  const handleToggleMarkReview = () => {
    onUpdateSession((prev) => {
      const exists = prev.markedForReview.includes(currentQuestion.id);
      return {
        ...prev,
        markedForReview: exists
          ? prev.markedForReview.filter((id) => id !== currentQuestion.id)
          : [...prev.markedForReview, currentQuestion.id],
      };
    });
  };

  const paletteStyle = (st: QuestionPaletteState, isCurrent: boolean) => {
    const ring = isCurrent ? 'ring-2 ring-[#4169D8] ring-offset-2' : '';
    switch (st) {
      case 'answered':
        return `bg-[#16845D] text-white border-[#16845D] ${ring}`;
      case 'answered_marked':
        return `bg-[#4169D8] text-white border-[#4169D8] ${ring}`;
      case 'marked_review':
        return `bg-[#E5A83B] text-[#0B1930] border-[#E5A83B] ${ring}`;
      case 'not_answered':
        return `bg-[#FDF2EE] text-[#B8432A] border-[#E77960] ${ring}`;
      case 'not_visited':
      default:
        return `bg-[#F2F5F9] text-[#526579] border-[#D4E2F1] ${ring}`;
    }
  };

  const isLowTime = session.remainingSec <= 300;

  return (
    <div className="min-h-screen bg-[#F2F5F9] text-[#172B40] flex flex-col overflow-x-hidden">
      {/* Compact Sticky Exam Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#0B1930] via-[#142B49] to-[#1E4182] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setConfirmExitOpen(true)}
              className="min-w-[42px] min-h-[42px] rounded-xl bg-white/12 hover:bg-white/22 flex items-center justify-center text-white shrink-0 transition-colors cursor-pointer"
              aria-label="Exit examination"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[15px] font-bold truncate">{session.title}</p>
              <p className="text-xs text-[#C7D9F2] font-mono tabular-nums truncate">
                Q {session.currentIndex + 1}/{session.questions.length} · Ans {counts.totalAnswered}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className={`px-3.5 py-2 rounded-xl font-mono text-[15px] font-bold tabular-nums flex items-center gap-1.5 ${
                isLowTime
                  ? 'bg-[#D6583E] text-white'
                  : 'bg-[#0B1930]/80 border border-white/15 text-[#7CE4EE]'
              }`}
              aria-label={isLowTime ? 'Warning: under 5 minutes remaining' : 'Time remaining'}
            >
              {isLowTime ? <AlertTriangle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
              <span>{formatTimer(session.remainingSec)}</span>
            </div>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="lg:hidden min-h-[42px] px-3 rounded-xl bg-white/12 hover:bg-white/22 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Grid className="w-4 h-4" />
              <span>Palette</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmSubmitOpen(true)}
              className="hidden sm:flex min-h-[42px] px-4 py-2 bg-[#16845D] hover:bg-[#116B4B] text-white text-sm font-bold rounded-xl items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Submit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Split */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-12">
        {/* 5-Minute Remaining Visual & Audio Alert Banner */}
        {isLowTime && !fiveMinAlertDismissed && (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-5 p-4 sm:p-5 rounded-2xl bg-[#FDF2EE] border border-[#E77960] text-[#172B40] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#D6583E] text-white flex items-center justify-center shrink-0 mt-0.5">
                <BellRing className="w-5 h-5" />
              </div>
              <div>
                <p className="text-base font-bold text-[#9A341F]">
                  Final 5-Minute Warning ·{' '}
                  <span className="font-mono tabular-nums">{formatTimer(session.remainingSec)}</span> left
                </p>
                <p className="text-sm text-[#7D2B1A] mt-0.5">
                  Unanswered: <strong className="font-mono tabular-nums">{session.questions.length - counts.totalAnswered}</strong>
                  {' · '}Marked for review:{' '}
                  <strong className="font-mono tabular-nums">{counts.marked + counts.answeredMarked}</strong>
                  {' · '}Auto-submits at 00:00.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={playFiveMinuteWarningChime}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E77960]/50 text-[#9A341F] hover:bg-[#FCE6DE] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Replay Alert</span>
              </button>
              <button
                type="button"
                onClick={() => setFiveMinAudioMuted((prev) => !prev)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E77960]/50 text-[#9A341F] hover:bg-[#FCE6DE] text-xs font-bold transition-colors cursor-pointer"
              >
                {fiveMinAudioMuted ? 'Unmute Alert' : 'Mute Alert'}
              </button>
              <button
                type="button"
                onClick={() => setFiveMinAlertDismissed(true)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#D6583E] hover:bg-[#B8432A] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols: Large Readable Distraction-Free Question Card */}
          <div className="lg:col-span-8 bg-white border border-[#D4E2F1] shadow-[0_10px_28px_rgba(11,25,48,0.06)] rounded-2xl p-5 sm:p-8">
            {/* Clean Unboxed Metadata Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5EEF7] mb-6">
              <div className="text-sm text-[#526579] font-medium flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-mono font-bold text-[#142B49] tabular-nums">
                  Question {session.currentIndex + 1} of {session.questions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#087F8C] font-bold">{subjectName}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#4169D8] font-semibold">
                  {normalizeDifficulty(currentQuestion.difficulty)}
                </span>
                {currentQuestion.examAuthority && currentQuestion.examYear && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#9A6510] font-bold">
                      {currentQuestion.examAuthority} {currentQuestion.examYear}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3 text-sm font-mono text-[#526579] tabular-nums">
                <span>
                  +{session.marksPerQuestion} /{' '}
                  {session.negativeMarking > 0 ? `-${session.negativeMarking}` : '0'}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleBookmark(currentQuestion)}
                  className={`min-w-[40px] min-h-[40px] rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                    isBookmarked
                      ? 'bg-[#F5F1E9] border-[#E5A83B] text-[#8E5F0E]'
                      : 'bg-white border-[#D4E2F1] text-[#526579] hover:text-[#142B49]'
                  }`}
                  aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                >
                  <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            {/* Hands-Free Read Aloud Toolbar (Web Speech API) */}
            {speechSupported && (
              <div className="mb-6 p-3.5 rounded-xl bg-[#EAF1FA] border border-[#C8DAEE] flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTogglePlayPause}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      speechState === 'speaking'
                        ? 'bg-[#087F8C] text-white hover:bg-[#066974]'
                        : 'bg-[#142B49] text-white hover:bg-[#0B1930]'
                    }`}
                  >
                    {speechState === 'speaking' ? (
                      <>
                        <Pause className="w-4 h-4" />
                        <span>Pause Audio</span>
                      </>
                    ) : speechState === 'paused' ? (
                      <>
                        <Play className="w-4 h-4" />
                        <span>Resume</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        <span>Listen Aloud</span>
                      </>
                    )}
                  </button>

                  {speechState !== 'idle' && (
                    <button
                      type="button"
                      onClick={stopSpeech}
                      className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-[#C9D6E0] bg-white text-[#142B45] hover:bg-[#E7EFF4] text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      aria-label="Stop reading aloud"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span className="hidden sm:inline">Stop</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div
                    className="inline-flex items-center p-0.5 bg-white border border-[#DCE5EC] rounded-lg"
                    role="group"
                    aria-label="Audio playback speed"
                  >
                    {([0.85, 1, 1.25] as const).map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => handleChangeSpeechRate(rate)}
                        className={`min-h-[38px] px-2.5 text-xs font-mono font-bold tabular-nums rounded-md transition-colors cursor-pointer ${
                          speechRate === rate
                            ? 'bg-[#142B45] text-white'
                            : 'text-[#526579] hover:text-[#142B45]'
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleAutoRead}
                    aria-pressed={autoReadNext}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      autoReadNext
                        ? 'bg-[#ECF7F8] border-[#087F8C] text-[#087F8C]'
                        : 'bg-white border-[#C9D6E0] text-[#526579] hover:text-[#142B45]'
                    }`}
                  >
                    Auto-Read: {autoReadNext ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
            )}

            {/* Large Readable Question Stem (19px mobile, 22px desktop) */}
            <div
              className={`rounded-xl transition-colors mb-7 ${
                activeSegment === 'question'
                  ? 'bg-[#ECF7F8] p-4 -mx-4 ring-1 ring-[#087F8C]/40'
                  : ''
              }`}
            >
              {activeSegment === 'question' && (
                <p className="text-xs font-bold text-[#087F8C] mb-1.5">Reading question aloud</p>
              )}
              <h2 className="text-[19px] sm:text-[22px] font-semibold text-[#142B45] leading-[1.6]">
                {currentQuestion.questionText}
              </h2>
            </div>

            {/* Optional Image for Image-Based Practical / Micrograph Questions */}
            {currentQuestion.imageUrl && (
              <figure className="mb-7 rounded-xl overflow-hidden border border-[#DCE5EC] bg-[#F4F7F9]">
                {imgErrorId !== currentQuestion.id ? (
                  <img
                    src={currentQuestion.imageUrl}
                    alt={currentQuestion.imageCaption || 'Laboratory diagnostic reference image'}
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrorId(currentQuestion.id)}
                    className="w-full max-h-72 object-contain bg-white"
                  />
                ) : (
                  <div className="p-6 text-center text-sm text-[#526579]">
                    Reference diagnostic image unavailable offline.
                  </div>
                )}
                {currentQuestion.imageCaption && (
                  <figcaption className="px-4 py-2.5 text-sm text-[#526579] border-t border-[#DCE5EC]">
                    {currentQuestion.imageCaption}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Large Readable Options (17px mobile, 19px desktop) with Radio Selection Indicator */}
            <div className="space-y-3.5 mb-8" role="radiogroup" aria-label="Answer options">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isReadingThis = activeSegment === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left min-h-[64px] p-4 sm:p-5 rounded-xl border-2 transition-all flex items-start gap-3.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#EAF1FA] border-[#4169D8] text-[#142B49] shadow-[0_6px_16px_rgba(65,105,216,0.12)]'
                        : isReadingThis
                          ? 'bg-[#E6F4F6] border-[#087F8C]/70 text-[#142B49]'
                          : 'bg-white border-[#D4E2F1] hover:border-[#8BA8CE] hover:bg-[#F8FBFF] text-[#172B40]'
                    }`}
                  >
                    {/* Crisp Radio Circle + Letter Badge */}
                    <div className="flex items-center gap-2.5 shrink-0 mt-0.5">
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                          isSelected ? 'border-[#4169D8] bg-[#4169D8]' : 'border-[#9BB2CC] bg-white'
                        }`}
                      >
                        {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-lg font-mono text-sm font-bold flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#4169D8] text-white'
                            : isReadingThis
                              ? 'bg-[#087F8C] text-white'
                              : 'bg-[#EAF1FA] text-[#142B49]'
                        }`}
                      >
                        {LETTERS[idx]}
                      </span>
                    </div>

                    <span className="flex-1 text-[17px] sm:text-[19px] leading-[1.5] font-medium">
                      {opt}
                      {isReadingThis && (
                        <span className="block text-xs font-bold text-[#087F8C] mt-1">
                          Reading option {LETTERS[idx]}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Desktop Action Footer inside card */}
            <div className="hidden lg:flex items-center justify-between pt-6 border-t border-[#EDF2F6] gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleMarkReview}
                  className={`min-h-[46px] px-4 py-2 rounded-xl text-[15px] font-bold border flex items-center gap-2 transition-colors cursor-pointer ${
                    isMarked
                      ? 'bg-amber-50 border-[#D9A441] text-[#8E6514]'
                      : 'bg-white border-[#C9D6E0] text-[#172B40] hover:bg-[#F4F7F9]'
                  }`}
                >
                  <Flag className="w-4 h-4" />
                  <span>{isMarked ? 'Marked for Review' : 'Mark for Review'}</span>
                </button>
                <button
                  type="button"
                  disabled={selectedOption === undefined}
                  onClick={handleClearResponse}
                  className="min-h-[46px] px-4 py-2 rounded-xl text-[15px] font-bold border border-[#C9D6E0] text-[#172B40] hover:bg-[#F4F7F9] disabled:opacity-40 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Eraser className="w-4 h-4" />
                  <span>Clear</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={session.currentIndex === 0}
                  onClick={() => jumpToQuestion(session.currentIndex - 1)}
                  className="min-h-[46px] px-4 py-2 rounded-xl text-[15px] font-bold border border-[#C8D8EA] text-[#142B49] hover:bg-[#EAF1FA] disabled:opacity-40 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                {session.currentIndex < session.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => jumpToQuestion(session.currentIndex + 1)}
                    className="min-h-[46px] px-6 py-2 rounded-xl text-[15px] font-bold bg-[#142B49] hover:bg-[#0B1930] text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Save & Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmSubmitOpen(true)}
                    className="min-h-[46px] px-6 py-2 rounded-xl text-[15px] font-bold bg-[#16845D] hover:bg-[#116B4B] text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Finish & Submit</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right 4 cols: Desktop Question Palette */}
          <aside className="hidden lg:block lg:col-span-4 bg-white border border-[#D4E2F1] shadow-[0_10px_28px_rgba(11,25,48,0.06)] rounded-2xl overflow-hidden sticky top-20">
            <div className="px-6 py-4 bg-[#EAF1FA] border-b border-[#D4E2F1]">
              <h3 className="text-lg font-extrabold text-[#142B49]">Question Palette</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-2.5 text-sm text-[#526579] pb-4 border-b border-[#E5EEF7] mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-[#16845D] text-white font-mono text-xs font-bold flex items-center justify-center tabular-nums">
                    {counts.answered}
                  </span>
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-[#FDF2EE] border border-[#E77960] text-[#B8432A] font-mono text-xs font-bold flex items-center justify-center tabular-nums">
                    {counts.notAnswered}
                  </span>
                  <span>Not Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-[#E5A83B] text-[#0B1930] font-mono text-xs font-bold flex items-center justify-center tabular-nums">
                    {counts.marked}
                  </span>
                  <span>Marked Review</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-[#4169D8] text-white font-mono text-xs font-bold flex items-center justify-center tabular-nums">
                    {counts.answeredMarked}
                  </span>
                  <span>Ans + Marked</span>
                </div>
                <div className="flex items-center gap-2 col-span-2">
                  <span className="w-6 h-6 rounded-md bg-[#F2F5F9] border border-[#D4E2F1] text-[#526579] font-mono text-xs font-bold flex items-center justify-center tabular-nums">
                    {counts.notVisited}
                  </span>
                  <span>Not Visited</span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2 max-h-[340px] overflow-y-auto p-1 mb-5">
                {session.questions.map((q, i) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => jumpToQuestion(i)}
                    className={`h-10 rounded-lg border font-mono text-sm font-bold tabular-nums transition-colors cursor-pointer ${paletteStyle(
                      getQuestionState(q),
                      i === session.currentIndex,
                    )}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(true)}
                className="w-full min-h-[48px] px-4 py-2.5 bg-[#16845D] hover:bg-[#116B4B] text-white font-bold text-[15px] rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Submit Examination</span>
              </button>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Fixed Thumb-Zone Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#DCE5EC] px-3 py-2.5 pb-safe">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={session.currentIndex === 0}
            onClick={() => jumpToQuestion(session.currentIndex - 1)}
            className="min-h-[46px] px-3.5 rounded-xl border border-[#C9D6E0] text-[#142B45] font-bold text-sm disabled:opacity-40 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>

          <div className="flex items-center gap-1.5">
            {speechSupported && (
              <button
                type="button"
                onClick={speechState === 'speaking' ? stopSpeech : handleTogglePlayPause}
                aria-label={speechState === 'speaking' ? 'Stop reading aloud' : 'Listen to question'}
                className={`min-h-[46px] min-w-[46px] rounded-xl border flex items-center justify-center ${
                  speechState === 'speaking'
                    ? 'bg-[#087F8C] border-[#087F8C] text-white'
                    : 'bg-white border-[#C9D6E0] text-[#142B45]'
                }`}
              >
                {speechState === 'speaking' ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleMarkReview}
              aria-label="Mark for review"
              className={`min-h-[46px] min-w-[46px] px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 ${
                isMarked
                  ? 'bg-amber-50 border-[#D9A441] text-[#8E6514]'
                  : 'bg-white border-[#C9D6E0] text-[#172B40]'
              }`}
            >
              <Flag className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={selectedOption === undefined}
              onClick={handleClearResponse}
              aria-label="Clear selected answer"
              className="min-h-[46px] min-w-[46px] rounded-xl border border-[#C9D6E0] text-[#172B40] disabled:opacity-40 flex items-center justify-center"
            >
              <Eraser className="w-4 h-4" />
            </button>
          </div>

          {session.currentIndex < session.questions.length - 1 ? (
            <button
              type="button"
              onClick={() => jumpToQuestion(session.currentIndex + 1)}
              className="min-h-[46px] px-5 rounded-xl bg-[#142B45] text-white font-bold text-sm flex items-center gap-1"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmSubmitOpen(true)}
              className="min-h-[46px] px-5 rounded-xl bg-[#087F8C] text-white font-bold text-sm flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span>Submit</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Slide-Up Question Palette Sheet */}
      {paletteOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-[#0B1930]/65 backdrop-blur-sm flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-5 max-h-[84vh] flex flex-col">
            <div className="w-10 h-1.5 bg-[#C9D6E0] rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#142B45]">Question Palette</h3>
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="min-w-[42px] min-h-[42px] rounded-xl bg-[#F4F7F9] flex items-center justify-center text-[#142B45]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm text-[#526579] pb-3 border-b border-[#EDF2F6] mb-4">
              <span>Answered: {counts.answered}</span>
              <span>Not Answered: {counts.notAnswered}</span>
              <span>Marked Review: {counts.marked}</span>
              <span>Ans + Marked: {counts.answeredMarked}</span>
            </div>

            <div className="grid grid-cols-5 gap-2.5 overflow-y-auto py-1 mb-5">
              {session.questions.map((q, i) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => jumpToQuestion(i)}
                  className={`h-11 rounded-xl border font-mono text-sm font-bold tabular-nums ${paletteStyle(
                    getQuestionState(q),
                    i === session.currentIndex,
                  )}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setPaletteOpen(false);
                setConfirmSubmitOpen(true);
              }}
              className="w-full min-h-[50px] bg-[#087F8C] text-white font-bold text-base rounded-xl flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Test</span>
            </button>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {confirmSubmitOpen && (
        <div className="fixed inset-0 z-50 bg-[#0B1930]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl border border-[#D4E2F1] shadow-2xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-[#087F8C] via-[#4169D8] to-[#16845D]" />
            <div className="p-6">
              <h3 className="text-xl font-extrabold text-[#142B49] mb-2">Submit Examination?</h3>
              <p className="text-[15px] text-[#526579] mb-5">
                Once submitted, your answers will be scored with marking rules and complete clinical explanations will be unlocked.
              </p>
              <div className="grid grid-cols-3 gap-2.5 p-4 bg-[#EAF1FA] rounded-xl border border-[#C8DAEE] text-center mb-6">
                <div>
                  <p className="text-xs font-semibold text-[#526579]">Answered</p>
                  <p className="text-xl font-extrabold font-mono tabular-nums text-[#16845D]">
                    {counts.totalAnswered}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#526579]">Unanswered</p>
                  <p className="text-xl font-extrabold font-mono tabular-nums text-[#142B49]">
                    {session.questions.length - counts.totalAnswered}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#526579]">Marked</p>
                  <p className="text-xl font-extrabold font-mono tabular-nums text-[#A67010]">
                    {counts.marked + counts.answeredMarked}
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    onSubmitSession(session);
                  }}
                  className="flex-1 min-h-[48px] bg-[#16845D] hover:bg-[#116B4B] text-white font-bold text-base rounded-xl transition-colors cursor-pointer"
                >
                  Confirm Submit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSubmitOpen(false)}
                  className="flex-1 min-h-[48px] bg-white border border-[#C8D8EA] text-[#142B49] font-bold text-base rounded-xl hover:bg-[#EAF1FA] transition-colors cursor-pointer"
                >
                  Resume Test
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {confirmExitOpen && (
        <div className="fixed inset-0 z-50 bg-[#0B1930]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl border border-[#D4E2F1] shadow-2xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-[#E5A83B] to-[#E77960]" />
            <div className="p-6">
              <div className="flex items-center gap-2.5 text-[#B87E14] mb-2">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-xl font-extrabold text-[#142B49]">Leave Active Exam?</h3>
              </div>
              <p className="text-[15px] text-[#526579] mb-6">
                You can submit now to save your score and inspect full explanations, or discard this unfinished session.
              </p>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setConfirmExitOpen(false);
                    onSubmitSession(session);
                  }}
                  className="w-full min-h-[48px] bg-[#087F8C] hover:bg-[#066974] text-white font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Submit & View Results Instead
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    onExitSession();
                  }}
                  className="w-full min-h-[48px] bg-[#FDF2EE] text-[#B8432A] border border-[#E77960] font-bold rounded-xl hover:bg-[#FCE6DE] transition-colors cursor-pointer"
                >
                  Discard & Exit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmExitOpen(false)}
                  className="w-full min-h-[48px] bg-white border border-[#C8D8EA] text-[#142B49] font-bold rounded-xl hover:bg-[#EAF1FA] transition-colors cursor-pointer"
                >
                  Keep Taking Test
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
