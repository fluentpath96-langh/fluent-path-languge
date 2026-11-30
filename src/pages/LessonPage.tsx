import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { Lesson, LevelId, UserProgress } from '../types/lesson';
import { checkAnswer } from '../utils/answerChecker';
import { getLessonImagePath } from '../utils/lessonLoader';
import { GermanKeyboard } from '../components/GermanKeyboard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SpeakerButton } from '../components/SpeakerButton';
import { UrduText } from '../components/UrduText';
import { GermanArticleText, ArticleLegend } from '../components/GermanArticleText';

interface LessonPageProps {
  lesson: Lesson | undefined;
  levelId: LevelId;
  allLessonsInLevel: Lesson[];
  progress: UserProgress;
  onNavigateLevel: (levelId: LevelId) => void;
  onNavigateLesson: (levelId: LevelId, lessonId: string) => void;
  onCompleteLesson: (lessonId: string, levelId: LevelId, score: number) => void;
}

type LessonSection = 'goal' | 'vocabulary' | 'grammar' | 'dialogue' | 'exercises' | 'summary';

const SECTIONS_ORDER: { id: LessonSection; label: string }[] = [
  { id: 'goal', label: 'Goal' },
  { id: 'vocabulary', label: 'Vocabulary' },
  { id: 'grammar', label: 'Grammar' },
  { id: 'dialogue', label: 'Dialogue' },
  { id: 'exercises', label: 'Exercises' },
  { id: 'summary', label: 'Summary' },
];

export const LessonPage: React.FC<LessonPageProps> = ({
  lesson,
  levelId,
  allLessonsInLevel,
  progress: _progress,
  onNavigateLevel,
  onNavigateLesson,
  onCompleteLesson,
}) => {
  // Edge Case: Invalid or malformed lesson
  if (!lesson) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white border border-red-200 rounded-3xl text-center space-y-6 shadow-xs">
        <div className="w-16 h-16 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <AlertCircle size={32} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-900">Lesson Not Found or Malformed</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            The requested lesson could not be loaded. Please ensure the JSON file is properly formatted and placed in <code>/content/{levelId.toLowerCase()}/</code>.
          </p>
        </div>
        <div className="pt-2 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigateLevel(levelId)}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Back to {levelId} Lessons
          </button>
        </div>
      </div>
    );
  }

  // Restore active section from sessionStorage if user refreshes mid-lesson
  const sessionKey = `deutschflow_active_section_${lesson.id}`;
  const [activeSection, setActiveSection] = useState<LessonSection>(() => {
    try {
      const saved = sessionStorage.getItem(sessionKey);
      if (saved && SECTIONS_ORDER.some((s) => s.id === saved)) {
        return saved as LessonSection;
      }
    } catch {
      // Ignore
    }
    return 'goal';
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(sessionKey, activeSection);
    } catch {
      // Ignore
    }
  }, [activeSection, sessionKey]);

  // Dev-only image auditing: console.warn once per lesson with list of missing files
  const warnedLessonsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!import.meta.env.DEV || !lesson || warnedLessonsRef.current.has(lesson.id)) return;
    warnedLessonsRef.current.add(lesson.id);

    const imagesToCheck: { file: string; url: string }[] = [];
    if (lesson.image) {
      imagesToCheck.push({ file: lesson.image, url: getLessonImagePath(levelId, lesson.id, lesson.image) });
    }
    if (Array.isArray(lesson.vocabulary)) {
      for (const v of lesson.vocabulary) {
        if (v && v.image) {
          imagesToCheck.push({ file: v.image, url: getLessonImagePath(levelId, lesson.id, v.image) });
        }
      }
    }

    if (imagesToCheck.length === 0) return;

    Promise.all(
      imagesToCheck.map(async ({ file, url }) => {
        try {
          const res = await fetch(url, { method: 'HEAD' });
          if (!res.ok) return file;
          return null;
        } catch {
          return file;
        }
      })
    ).then((results) => {
      const missing = results.filter((f): f is string => Boolean(f));
      if (missing.length > 0) {
        console.warn(`[DeutschFlow Dev] Lesson ${lesson.id} missing images (${missing.length}):`, missing);
      }
    });
  }, [lesson, levelId]);

  // Section 2: Vocabulary Flashcards State
  const [currentVocabIndex, setCurrentVocabIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Section 4: Dialogue Translations toggle
  const [showEnglishDialogue, setShowEnglishDialogue] = useState(true);

  // Section 5: Exercises State
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [userInputs, setUserInputs] = useState<Record<number, string>>({});
  const [evaluatedAnswers, setEvaluatedAnswers] = useState<
    Record<number, { isCorrect: boolean; feedback: string; correctAns: string }>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false); // Double-click protection

  // Score & Summary
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [hasTriggeredConfetti, setHasTriggeredConfetti] = useState(false);

  // Active text input reference for the German keyboard
  const inputRef = useRef<HTMLInputElement>(null);

  // Trigger celebration confetti on passing score (>= 70%)
  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#ef4444', '#10b981', '#3b82f6', '#8b5cf6'],
      });
    } catch (e) {
      console.warn('Confetti error:', e);
    }
  };

  // Keyboard navigation for vocabulary flashcards
  useEffect(() => {
    if (activeSection !== 'vocabulary') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        handleNextVocab();
      } else if (e.key === 'ArrowLeft') {
        handlePrevVocab();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSection, currentVocabIndex, isFlipped, lesson.vocabulary.length]);

  const handleNextVocab = () => {
    setIsFlipped(false);
    if (currentVocabIndex < lesson.vocabulary.length - 1) {
      setCurrentVocabIndex((prev) => prev + 1);
    }
  };

  const handlePrevVocab = () => {
    setIsFlipped(false);
    if (currentVocabIndex > 0) {
      setCurrentVocabIndex((prev) => prev - 1);
    }
  };

  // Handle German Keyboard Character Insertion
  const handleInsertChar = (char: string) => {
    const el = inputRef.current;
    const currentVal = userInputs[exerciseIndex] || '';

    if (!el) {
      setUserInputs((prev) => ({
        ...prev,
        [exerciseIndex]: currentVal + char,
      }));
      return;
    }

    const start = el.selectionStart ?? currentVal.length;
    const end = el.selectionEnd ?? currentVal.length;
    const newVal = currentVal.substring(0, start) + char + currentVal.substring(end);

    setUserInputs((prev) => ({
      ...prev,
      [exerciseIndex]: newVal,
    }));

    // Reset cursor position directly after the inserted character and refocus
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + char.length, start + char.length);
    }, 0);
  };

  // Handle Checking an Exercise Answer
  const handleCheckCurrentExercise = (overrideInput?: string) => {
    if (isSubmitting) return; // Anti-double-click guard
    const currentExercise = lesson.exercises[exerciseIndex];
    if (!currentExercise) return;

    setIsSubmitting(true);

    const inputToCheck = overrideInput !== undefined ? overrideInput : userInputs[exerciseIndex] || '';

    let isCorrect = false;
    let correctAns = '';
    const explanation = currentExercise.explanation || '';

    if (currentExercise.type === 'multiple-choice') {
      correctAns = currentExercise.answer;
      isCorrect = inputToCheck.trim().toLowerCase() === currentExercise.answer.trim().toLowerCase();
    } else if (currentExercise.type === 'fill-blank') {
      correctAns = currentExercise.answer;
      const res = checkAnswer(inputToCheck, currentExercise.answer);
      isCorrect = res.isCorrect;
    } else if (currentExercise.type === 'translate') {
      correctAns = currentExercise.answer;
      const res = checkAnswer(inputToCheck, currentExercise.answer, currentExercise.acceptable);
      isCorrect = res.isCorrect;
    }

    setEvaluatedAnswers((prev) => ({
      ...prev,
      [exerciseIndex]: {
        isCorrect,
        feedback: explanation,
        correctAns,
      },
    }));

    // Release submitting lock after brief delay
    setTimeout(() => {
      setIsSubmitting(false);
    }, 200);
  };

  // Proceed to next exercise or calculate final score
  const handleNextExercise = () => {
    if (exerciseIndex < lesson.exercises.length - 1) {
      setExerciseIndex((prev) => prev + 1);
    } else {
      // Calculate final score
      const total = lesson.exercises.length;
      let correctCount = 0;
      for (let i = 0; i < total; i++) {
        if (evaluatedAnswers[i]?.isCorrect) {
          correctCount++;
        }
      }
      const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 100;
      setFinalScore(scorePct);
      setActiveSection('summary');

      if (scorePct >= 70) {
        onCompleteLesson(lesson.id, levelId, scorePct);
        if (!hasTriggeredConfetti) {
          setHasTriggeredConfetti(true);
          triggerConfetti();
        }
      }
    }
  };

  // Retry exercises
  const handleRetryExercises = () => {
    setExerciseIndex(0);
    setUserInputs({});
    setEvaluatedAnswers({});
    setFinalScore(null);
    setHasTriggeredConfetti(false);
    setActiveSection('exercises');
  };

  // Find next lesson in the level
  const currentIndexInLevel = allLessonsInLevel.findIndex((l) => l.id === lesson.id);
  const nextLesson = allLessonsInLevel[currentIndexInLevel + 1];

  const currentVocab = lesson.vocabulary[currentVocabIndex];
  const currentEx = lesson.exercises[exerciseIndex];
  const currentEval = evaluatedAnswers[exerciseIndex];

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-6 space-y-4 sm:space-y-6 min-w-0">
      {/* Top Header & Back Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => onNavigateLevel(levelId)}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer self-start"
        >
          <ArrowLeft size={16} />
          <span>Back to {levelId} Overview</span>
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 shrink-0">
            {levelId}
          </span>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-slate-700 truncate max-w-[200px] sm:max-w-xs">
              {lesson.title}
            </span>
            <UrduText text={lesson.title_ur} className="text-[11px] font-semibold text-amber-800 truncate" />
          </div>
        </div>
      </div>

      {/* Sequential Stepper Navigation Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-1.5 sm:p-2 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between overflow-x-auto gap-1 scrollbar-none pb-0.5">
          {SECTIONS_ORDER.map((sec, idx) => {
            const isActive = activeSection === sec.id;
            const isCompleted =
              SECTIONS_ORDER.findIndex((s) => s.id === activeSection) > idx ||
              (activeSection === 'summary' && finalScore !== null && finalScore >= 70);

            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : isCompleted
                    ? 'text-emerald-700 hover:bg-emerald-50'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ${
                    isActive
                      ? 'bg-white text-slate-950'
                      : isCompleted
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {isCompleted ? <Check size={12} strokeWidth={3} /> : idx + 1}
                </span>
                <span className="text-xs">{sec.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: GOAL */}
      {activeSection === 'goal' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-black">
                {levelId}
              </span>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Lesson Objective
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {lesson.title}
                </h1>
                <UrduText
                  text={lesson.title_ur}
                  className="text-lg sm:text-xl font-bold text-amber-800 pt-1"
                />
              </div>
            </div>

            {/* Lesson Image with Graceful Fallback */}
            <ImageWithFallback
              src={getLessonImagePath(levelId, lesson.id, lesson.image)}
              alt={lesson.title}
              fallbackTitle={lesson.title}
              aspectRatio="video"
              className="max-h-72"
            />

            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                <TargetIcon />
                <span>What you will achieve:</span>
              </h3>
              <p className="text-sm sm:text-base text-amber-950 leading-relaxed font-medium">
                {lesson.goal}
              </p>
              <UrduText
                text={lesson.goal_ur}
                className="text-sm text-amber-950/90 pt-1 border-t border-amber-200/60"
              />
            </div>

            {/* Module Breakdown Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
                <span className="text-xl font-black text-slate-800">{lesson.vocabulary.length}</span>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                  Vocabulary
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
                <span className="text-xl font-black text-slate-800">{lesson.grammar.length}</span>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                  Grammar Notes
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
                <span className="text-xl font-black text-slate-800">{lesson.dialogue.length}</span>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                  Dialogue Lines
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
                <span className="text-xl font-black text-slate-800">{lesson.exercises.length}</span>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                  Exercises
                </p>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveSection('vocabulary')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-md transition-all cursor-pointer"
              >
                <span>Start Vocabulary Flashcards</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: VOCABULARY (FLASHCARDS) */}
      {activeSection === 'vocabulary' && currentVocab && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Vocabulary Flashcards</h2>
              <p className="text-xs text-slate-500">
                Click the card or press Space to flip. Click the speaker to hear native German pronunciation.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ArticleLegend />
              <span className="text-xs font-bold px-3 py-1 bg-slate-100 text-slate-700 rounded-full">
                Card {currentVocabIndex + 1} of {lesson.vocabulary.length}
              </span>
            </div>
          </div>

          {/* 3D Flip Card Container */}
          <div className="perspective-1000 min-h-[360px] flex">
            <div
              onClick={() => setIsFlipped(!isFlipped)}
              className={`w-full rounded-3xl border border-slate-200 p-8 sm:p-12 transition-transform duration-500 transform-style-3d cursor-pointer shadow-md flex flex-col justify-between select-none relative ${
                isFlipped ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200' : 'bg-white'
              }`}
            >
              {/* Card Top Label */}
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-bold uppercase tracking-wider">
                  {isFlipped ? 'Meaning & Example (Back)' : 'German Word (Front)'}
                </span>
                <span className="text-[11px] bg-slate-100 px-2 py-0.5 rounded-md text-slate-600">
                  {isFlipped ? 'Tap to see German' : 'Tap to flip'}
                </span>
              </div>

              {/* Card Center Content */}
              <div className="my-auto text-center space-y-4 py-4">
                {!isFlipped ? (
                  /* Front: German Word (primary, large) + Illustration + Audio (German only) */
                  <div className="space-y-4 max-w-md mx-auto">
                    {currentVocab.image && (
                      <div className="w-44 sm:w-56 aspect-[4/3] mx-auto overflow-hidden rounded-2xl shadow-xs border border-slate-100">
                        <ImageWithFallback
                          src={getLessonImagePath(levelId, lesson.id, currentVocab.image)}
                          alt={currentVocab.de}
                          fallbackTitle={currentVocab.de}
                          aspectRatio="4/3"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-center gap-3">
                      <h3
                        className={`font-black text-slate-900 tracking-tight transition-all ${
                          currentVocab.de.length > 25
                            ? 'text-xl sm:text-2xl md:text-3xl'
                            : currentVocab.de.length > 15
                            ? 'text-2xl sm:text-3xl md:text-4xl'
                            : 'text-3xl sm:text-4xl lg:text-5xl'
                        }`}
                      >
                        <GermanArticleText text={currentVocab.de} />
                      </h3>
                      <SpeakerButton text={currentVocab.de} size="lg" />
                    </div>
                    <p className="text-xs text-slate-400">Tap to reveal English & Urdu translation</p>
                  </div>
                ) : (
                  /* Back: English Translation -> Urdu Translation -> Example Sentences */
                  <div className="space-y-5 animate-in fade-in duration-200">
                    <div className="space-y-1">
                      {/* English Meaning */}
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-amber-950">
                        {currentVocab.en}
                      </h3>
                      {/* Urdu Meaning (under English) */}
                      <UrduText
                        text={currentVocab.ur}
                        className="text-xl sm:text-2xl font-bold text-amber-900"
                      />
                      <p className="text-xs text-amber-700/80 font-medium pt-1">
                        German: <strong><GermanArticleText text={currentVocab.de} /></strong>
                      </p>
                    </div>

                    {currentVocab.example_de && (
                      <div className="bg-white/80 border border-amber-200/80 rounded-2xl p-4 text-left max-w-lg mx-auto space-y-1.5 shadow-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                            Example Sentence:
                          </span>
                          <SpeakerButton text={currentVocab.example_de} size="sm" />
                        </div>
                        {/* German primary */}
                        <p className="text-sm font-bold text-slate-900">
                          <GermanArticleText text={currentVocab.example_de} />
                        </p>
                        {/* English translation */}
                        {currentVocab.example_en && (
                          <p className="text-xs text-slate-600 italic">
                            {currentVocab.example_en}
                          </p>
                        )}
                        {/* Urdu translation under English */}
                        <UrduText
                          text={currentVocab.example_ur}
                          className="text-xs text-amber-900 pt-0.5"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Card Bottom Progress Bar */}
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full transition-all duration-300"
                  style={{
                    width: `${((currentVocabIndex + 1) / lesson.vocabulary.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Flashcard Navigation Controls */}
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <button
              type="button"
              onClick={handlePrevVocab}
              disabled={currentVocabIndex === 0}
              className={`px-3 sm:px-5 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                currentVocabIndex === 0
                  ? 'border-slate-200 text-slate-300 cursor-not-allowed'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <span className="hidden sm:inline">Previous Card</span>
              <span className="sm:inline hidden"> </span>
              <span className="sm:hidden">← Prev</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFlipped(!isFlipped)}
              className="px-3 sm:px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-100 text-amber-900 hover:bg-amber-200 transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">{isFlipped ? 'Show Front' : 'Flip Card'}</span>
              <span className="sm:hidden">{isFlipped ? 'Front' : 'Flip'}</span>
            </button>

            {currentVocabIndex < lesson.vocabulary.length - 1 ? (
              <button
                type="button"
                onClick={handleNextVocab}
                className="px-3 sm:px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer"
              >
                <span className="hidden sm:inline">Next Card</span>
                <span className="sm:hidden">Next →</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection('grammar')}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-3.5 sm:px-6 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer"
              >
                <span className="hidden sm:inline">Continue to Grammar</span>
                <span className="sm:hidden">Grammar →</span>
                <ArrowRight size={14} className="hidden sm:inline" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* SECTION 3: GRAMMAR */}
      {activeSection === 'grammar' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Grammar Notes & Rules</h2>
            <p className="text-xs text-slate-500">
              Key structures, word orders, and linguistic rules for this lesson.
            </p>
          </div>

          <div className="space-y-6">
            {lesson.grammar.map((rule, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 font-black text-xs flex items-center justify-center shrink-0">
                    §{idx + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{rule.title}</h3>
                    <UrduText
                      text={rule.title_ur}
                      className="text-sm font-semibold text-amber-900 pt-0.5"
                    />
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {rule.explanation}
                  </p>
                  <UrduText
                    text={rule.explanation_ur}
                    className="text-xs text-amber-950/90 pt-1 border-t border-slate-200/60"
                  />
                </div>

                {rule.examples.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Examples:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {rule.examples.map((ex, exIdx) => (
                        <div
                          key={exIdx}
                          className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-3.5 flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1 flex-1">
                            {/* German primary */}
                            <p className="text-sm font-bold text-slate-900">
                              <GermanArticleText text={ex.de} />
                            </p>
                            {/* English */}
                            <p className="text-xs text-slate-600">{ex.en}</p>
                            {/* Urdu under English */}
                            <UrduText
                              text={ex.ur}
                              className="text-xs text-amber-900 pt-0.5"
                            />
                          </div>
                          <SpeakerButton text={ex.de} size="sm" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveSection('vocabulary')}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer text-center"
            >
              Back to Vocabulary
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('dialogue')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs cursor-pointer"
            >
              <span>Continue to Dialogue</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* SECTION 4: DIALOGUE */}
      {activeSection === 'dialogue' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Real-World Dialogue</h2>
              <p className="text-xs text-slate-500">
                Listen to how native speakers communicate in this realistic scenario.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowEnglishDialogue(!showEnglishDialogue)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold self-start sm:self-auto cursor-pointer"
            >
              {showEnglishDialogue ? <EyeOff size={14} /> : <Eye size={14} />}
              <span>{showEnglishDialogue ? 'Hide Subtitles' : 'Show Subtitles'}</span>
            </button>
          </div>

          {/* Dialogue Messenger Container */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
            {lesson.dialogue.map((line, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-3 ${isEven ? 'justify-start' : 'justify-start sm:flex-row-reverse'}`}
                >
                  {/* Speaker Avatar */}
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none ${
                      isEven ? 'bg-amber-100 text-amber-900' : 'bg-blue-100 text-blue-900'
                    }`}
                  >
                    {line.speaker.slice(0, 2).toUpperCase()}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`max-w-lg rounded-2xl p-4 space-y-1.5 shadow-xs ${
                      isEven
                        ? 'bg-slate-50 border border-slate-200/80 rounded-tl-xs'
                        : 'bg-amber-50/60 border border-amber-200/80 rounded-tr-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {line.speaker}
                      </span>
                      <SpeakerButton text={line.de} size="sm" />
                    </div>

                    {/* German primary text */}
                    <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                      <GermanArticleText text={line.de} />
                    </p>

                    {showEnglishDialogue && (
                      <div className="border-t border-slate-200/50 pt-1.5 mt-1 space-y-1">
                        {/* English subtitle */}
                        <p className="text-xs text-slate-600 italic">
                          {line.en}
                        </p>
                        {/* Urdu subtitle under English */}
                        <UrduText
                          text={line.ur}
                          className="text-xs text-amber-900/90 pt-0.5"
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveSection('grammar')}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer text-center"
            >
              Back to Grammar
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('exercises')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs cursor-pointer"
            >
              <span>Start Exercises ({lesson.exercises.length})</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* SECTION 5: EXERCISES */}
      {activeSection === 'exercises' && currentEx && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Knowledge Check</h2>
              <p className="text-xs text-slate-500">
                Score at least 70% to master this lesson and unlock subsequent lessons.
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-slate-100 text-slate-700 rounded-full">
              Question {exerciseIndex + 1} of {lesson.exercises.length}
            </span>
          </div>

          {/* Exercise Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                {currentEx.type.replace('-', ' ')}
              </span>

              {/* Optional Urdu Hint */}
              {currentEx.hint_ur && (
                <div className="flex items-center gap-1.5">
                  <UrduText
                    text={`اشارہ: ${currentEx.hint_ur}`}
                    className="text-xs text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/60"
                  />
                </div>
              )}
            </div>

            {/* TYPE 1: MULTIPLE CHOICE */}
            {currentEx.type === 'multiple-choice' && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-slate-900">{currentEx.question}</h3>
                  <SpeakerButton text={currentEx.question} size="sm" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentEx.options.map((option, optIdx) => {
                    const isSelected = userInputs[exerciseIndex] === option;
                    const isAnswerEvaluated = Boolean(currentEval);
                    const isOptionCorrect = option.trim().toLowerCase() === currentEx.answer.trim().toLowerCase();

                    let btnClass = 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200';
                    if (isAnswerEvaluated) {
                      if (isOptionCorrect) {
                        btnClass = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                      } else if (isSelected && !currentEval.isCorrect) {
                        btnClass = 'bg-red-100 border-red-400 text-red-900 font-bold line-through';
                      } else {
                        btnClass = 'bg-slate-50 text-slate-400 border-slate-200 opacity-60';
                      }
                    } else if (isSelected) {
                      btnClass = 'bg-amber-100 border-amber-400 text-amber-950 font-bold';
                    }

                    return (
                      <div
                        key={optIdx}
                        role="button"
                        tabIndex={isAnswerEvaluated || isSubmitting ? -1 : 0}
                        aria-disabled={isAnswerEvaluated || isSubmitting}
                        onClick={() => {
                          if (isAnswerEvaluated || isSubmitting) return;
                          setUserInputs((prev) => ({ ...prev, [exerciseIndex]: option }));
                          // Auto check on selection with debounce protection
                          handleCheckCurrentExercise(option);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            if (isAnswerEvaluated || isSubmitting) return;
                            setUserInputs((prev) => ({ ...prev, [exerciseIndex]: option }));
                            handleCheckCurrentExercise(option);
                          }
                        }}
                        className={`p-3.5 sm:p-4 rounded-2xl border text-left text-sm transition-all flex items-center justify-between gap-3 cursor-pointer select-none ${btnClass}`}
                      >
                        <span className="flex-1 font-medium">
                          <GermanArticleText text={option} />
                        </span>
                        <SpeakerButton text={option} size="sm" />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TYPE 2: FILL IN THE BLANK */}
            {currentEx.type === 'fill-blank' && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-500 font-medium">
                      Fill in the missing word:
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                      <GermanArticleText text={currentEx.sentence} />
                    </h3>
                  </div>
                  <SpeakerButton text={currentEx.sentence.replace('___', currentEx.answer)} size="sm" />
                </div>

                <div className="space-y-2">
                  <input
                    ref={inputRef}
                    type="text"
                    disabled={Boolean(currentEval) || isSubmitting}
                    value={userInputs[exerciseIndex] || ''}
                    onChange={(e) =>
                      setUserInputs((prev) => ({ ...prev, [exerciseIndex]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !currentEval) {
                        handleCheckCurrentExercise();
                      }
                    }}
                    placeholder="Type the missing German word..."
                    className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 text-base font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                  />

                  {/* Attached German Keyboard */}
                  {!currentEval && (
                    <GermanKeyboard onInsert={handleInsertChar} showHelperTip={true} />
                  )}
                </div>

                {!currentEval && (
                  <button
                    type="button"
                    disabled={!userInputs[exerciseIndex]?.trim() || isSubmitting}
                    onClick={() => handleCheckCurrentExercise()}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white font-bold text-xs cursor-pointer transition-colors"
                  >
                    Check Answer
                  </button>
                )}
              </div>
            )}

            {/* TYPE 3: TRANSLATE */}
            {currentEx.type === 'translate' && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-xs text-slate-500 font-medium">Translate to German:</span>
                  <h3 className="text-xl font-bold text-slate-900">{currentEx.prompt}</h3>
                </div>

                <div className="space-y-2">
                  <input
                    ref={inputRef}
                    type="text"
                    disabled={Boolean(currentEval) || isSubmitting}
                    value={userInputs[exerciseIndex] || ''}
                    onChange={(e) =>
                      setUserInputs((prev) => ({ ...prev, [exerciseIndex]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !currentEval) {
                        handleCheckCurrentExercise();
                      }
                    }}
                    placeholder="Write German translation here..."
                    className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 text-base font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                  />

                  {/* Attached German Keyboard */}
                  {!currentEval && (
                    <GermanKeyboard onInsert={handleInsertChar} showHelperTip={true} />
                  )}
                </div>

                {!currentEval && (
                  <button
                    type="button"
                    disabled={!userInputs[exerciseIndex]?.trim() || isSubmitting}
                    onClick={() => handleCheckCurrentExercise()}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white font-bold text-xs cursor-pointer transition-colors"
                  >
                    Check Answer
                  </button>
                )}
              </div>
            )}

            {/* Answer Feedback Banner */}
            {currentEval && (
              <div
                className={`p-5 rounded-2xl border animate-in fade-in duration-150 space-y-2.5 ${
                  currentEval.isCorrect
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-red-50 border-red-300 text-red-950'
                }`}
              >
                <div className="flex items-center gap-2">
                  {currentEval.isCorrect ? (
                    <>
                      <CheckCircle2 size={20} className="text-emerald-600" />
                      <span className="font-extrabold text-sm text-emerald-800">
                        Richtig! Excellent work!
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle size={20} className="text-red-600" />
                      <span className="font-extrabold text-sm text-red-800">
                        Nicht ganz. Correct answer: <strong><GermanArticleText text={currentEval.correctAns} /></strong>
                      </span>
                    </>
                  )}
                </div>

                {/* English explanation */}
                {currentEval.feedback && (
                  <p className="text-xs text-slate-700 leading-relaxed pl-7">
                    {currentEval.feedback}
                  </p>
                )}

                {/* Optional Urdu explanation under English */}
                {currentEx.explanation_ur && (
                  <div className="pl-7 pt-1 border-t border-slate-200/50">
                    <UrduText
                      text={currentEx.explanation_ur}
                      className="text-xs text-amber-950 leading-relaxed"
                    />
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextExercise}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shadow-xs"
                  >
                    <span>
                      {exerciseIndex < lesson.exercises.length - 1 ? 'Next Question' : 'View Lesson Summary'}
                    </span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 6: SUMMARY */}
      {activeSection === 'summary' && finalScore !== null && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-md space-y-6">
            {/* Status Icon */}
            <div
              className={`w-20 h-20 rounded-3xl mx-auto flex items-center justify-center ${
                finalScore >= 70
                  ? 'bg-emerald-100 text-emerald-600 animate-bounce'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              {finalScore >= 70 ? <Trophy size={40} /> : <RotateCcw size={40} />}
            </div>

            {/* Score & Congratulation */}
            <div className="space-y-2 max-w-md mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Lesson Results
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
                {finalScore >= 70 ? 'Herzlichen Glückwunsch!' : 'Gut gemacht! Keep Going!'}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {finalScore >= 70
                  ? `You achieved ${finalScore}%, passing the required 70% threshold! Your progress has been saved.`
                  : `You scored ${finalScore}%. A minimum of 70% is required to pass and unlock subsequent lessons. Take another look and retry!`}
              </p>
              <UrduText
                text={
                  finalScore >= 70
                    ? `مبارک ہو! آپ نے ${finalScore}٪ اسکور حاصل کر کے سبق مکمل کر لیا ہے۔`
                    : `آپ نے ${finalScore}٪ اسکور کیا۔ اگلا سبق کھولنے کے لیے کم از کم 70٪ درکار ہیں۔ دوبارہ کوشش کریں!`
                }
                className="text-sm font-bold text-amber-900 pt-1"
              />
            </div>

            {/* Score Metric Card */}
            <div className="inline-block bg-slate-50 border border-slate-200 rounded-2xl px-8 py-4">
              <span className="text-4xl font-black text-slate-900">{finalScore}%</span>
              <span className="block text-xs font-semibold text-slate-500 uppercase mt-1">
                Final Accuracy
              </span>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
              {finalScore >= 70 ? (
                <>
                  {nextLesson ? (
                    <button
                      type="button"
                      onClick={() => onNavigateLesson(levelId, nextLesson.id)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-md transition-all cursor-pointer"
                    >
                      <span>Continue to Next Lesson</span>
                      <ArrowRight size={18} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigateLevel(levelId)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
                    >
                      <span>Level Overview ({levelId})</span>
                      <ArrowRight size={18} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRetryExercises}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer text-center"
                  >
                    Practice Exercises Again
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleRetryExercises}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md transition-all cursor-pointer"
                  >
                    <RotateCcw size={16} />
                    <span>Retry Exercises</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('vocabulary')}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer text-center"
                  >
                    Review Vocabulary & Grammar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function TargetIcon() {
  return (
    <svg className="w-4 h-4 text-amber-700 inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}
