import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Unlock,
} from 'lucide-react';
import type { Lesson, LevelId, UserProgress } from '../types/lesson';
import { LEVEL_METADATA } from '../utils/lessonLoader';
import {
  getLevelCompletionPercentage,
  isLessonUnlocked,
  isLevelUnlocked,
} from '../utils/storage';
import { UrduText } from '../components/UrduText';

interface LevelPageProps {
  levelId: LevelId;
  lessons: Lesson[];
  allLessonsByLevel: Record<LevelId, Lesson[]>;
  progress: UserProgress;
  onNavigateHome: () => void;
  onNavigateLesson: (levelId: LevelId, lessonId: string) => void;
  onToggleOverride: () => void;
}

export const LevelPage: React.FC<LevelPageProps> = ({
  levelId,
  lessons,
  allLessonsByLevel,
  progress,
  onNavigateHome,
  onNavigateLesson,
  onToggleOverride,
}) => {
  const meta = LEVEL_METADATA[levelId];
  const isLevelAccessible = isLevelUnlocked(levelId, allLessonsByLevel, progress);
  const completionPercentage = getLevelCompletionPercentage(lessons, progress);

  return (
    <div className="space-y-6 sm:space-y-10 py-4 sm:py-6 max-w-5xl mx-auto min-w-0">
      {/* Top Navigation */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center justify-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-xs hover:bg-slate-50 transition-all cursor-pointer w-full sm:w-auto"
        >
          <ArrowLeft size={16} />
          <span>Back to All Levels</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleOverride}
            className={`w-full sm:w-auto justify-center text-xs font-semibold px-3.5 py-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
              progress.unlockedOverride
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {progress.unlockedOverride ? <Unlock size={13} className="text-amber-600" /> : <Lock size={13} />}
            <span>{progress.unlockedOverride ? 'Unlock All (ON)' : 'Skip Ahead / Override'}</span>
          </button>
        </div>
      </div>

      {/* Level Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-xs">
        {/* Top Flag Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 flex">
          <div className="h-full w-1/3 bg-slate-900" />
          <div className="h-full w-1/3 bg-red-600" />
          <div className="h-full w-1/3 bg-amber-400" />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6 pt-2">
          <div className="space-y-2.5 sm:space-y-3 max-w-2xl min-w-0">
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {levelId}
              </span>
              <span className={`text-xs font-bold px-3 py-0.5 rounded-full border ${meta.color.badge}`}>
                {meta.name}
              </span>
              <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                {meta.cefr}
              </span>
            </div>

            <h1 className="text-lg sm:text-2xl font-bold text-slate-800">
              {meta.germanTitle}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {meta.description}
            </p>
          </div>

          {/* Level Progress Widget */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 w-full md:w-auto md:min-w-[220px] space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500">Level Progress</span>
              <span className="font-black text-slate-900">{completionPercentage}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>
                {lessons.filter((l) => progress.completedLessons[l.id.toLowerCase()]).length} of {lessons.length} Finished
              </span>
              {completionPercentage >= 80 && (
                <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                  <CheckCircle2 size={12} /> Next Level Ready
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Level Locked Warning Banner (if locked and override off) */}
      {!isLevelAccessible && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4">
          <Lock className="text-amber-600 shrink-0 mt-0.5" size={20} />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-amber-900">This Level is Currently Locked</h4>
            <p className="text-xs text-amber-800 leading-relaxed">
              To unlock level {levelId}, complete at least 80% of the previous level. Or, if you already have German experience and want to test directly into this level, click <strong>Placement Override</strong> above.
            </p>
          </div>
        </div>
      )}

      {/* Lessons List Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Curriculum Lessons
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            {lessons.length} {lessons.length === 1 ? 'Lesson' : 'Lessons'}
          </span>
        </div>

        {lessons.length === 0 ? (
          /* Empty Level: "Coming Soon" Edge Case UI */
          <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 text-center space-y-6 shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
              <Sparkles size={32} />
            </div>

            <div className="max-w-md mx-auto space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider">
                Coming Soon
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                {levelId} ({meta.name}) Lessons are in Development
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                We are actively curating native exercises, dialogues, and audio for this CEFR tier. Check back soon or contribute new lessons!
              </p>
            </div>

            {/* Planned Topics Syllabus */}
            <div className="max-w-lg mx-auto bg-slate-50 rounded-2xl p-5 border border-slate-200 text-left space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Planned Syllabus Topics for {levelId}:
              </h4>
              <ul className="space-y-2">
                {meta.sampleTopics.map((topic, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Student Update Banner */}
            <div className="max-w-lg mx-auto p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-left text-xs text-amber-950 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <Sparkles size={15} className="text-amber-700" />
                <span>New Lessons In Development</span>
              </div>
              <p className="text-[11px] text-amber-900 leading-relaxed">
                Native dialogues, pronunciation audio, and grammar exercises for {levelId} are being curated. Follow our Instagram <strong>@fluent_path96</strong> for release announcements!
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onNavigateHome}
                className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Return to Active Levels
              </button>
            </div>
          </div>
        ) : (
          /* Normal List of Lessons */
          <div className="space-y-4">
            {lessons.map((lesson, index) => {
              const record = progress.completedLessons[lesson.id.toLowerCase()];
              const isCompleted = Boolean(record);
              const isUnlocked = isLessonUnlocked(
                lesson.id,
                levelId,
                lessons,
                progress
              );
              const isCurrent = !isCompleted && isUnlocked;

              return (
                <div
                  key={lesson.id}
                  className={`relative rounded-2xl border p-4 sm:p-6 transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5 bg-white shadow-xs ${
                    isCompleted
                      ? 'border-emerald-200 hover:border-emerald-300'
                      : isCurrent
                      ? 'border-amber-300 ring-2 ring-amber-400/20 shadow-md'
                      : 'border-slate-200/70 bg-slate-50/60 opacity-80'
                  }`}
                >
                  {/* Left Column: Number, Title, Goal, Meta */}
                  <div className="space-y-2.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
                        Lesson {index + 1}
                      </span>

                      {/* Status Badges */}
                      {isCompleted ? (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                          <CheckCircle2 size={13} />
                          <span>Completed • {record.score}% Score</span>
                        </span>
                      ) : isCurrent ? (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                          <Sparkles size={13} className="text-amber-600" />
                          <span>Ready to Study</span>
                        </span>
                      ) : (
                        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-200/80 text-slate-600 flex items-center gap-1">
                          <Lock size={12} />
                          <span>Locked</span>
                        </span>
                      )}

                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock size={13} />
                        <span>~{lesson.estimatedMinutes} min</span>
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {lesson.title}
                      </h3>
                      <UrduText
                        text={lesson.title_ur}
                        className="text-sm font-semibold text-amber-800/90 pt-0.5"
                      />
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {lesson.goal}
                      </p>
                      <UrduText
                        text={lesson.goal_ur}
                        className="text-xs text-amber-900/80 leading-relaxed pt-0.5"
                      />
                    </div>

                    {/* Lesson contents preview chips */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                        {lesson.vocabulary.length} Vocab Cards
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                        {lesson.grammar.length} Grammar Rules
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                        {lesson.exercises.length} Interactive Exercises
                      </span>
                    </div>
                  </div>

                  {/* Right Action Button */}
                  <div className="shrink-0 flex items-center sm:self-center">
                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => onNavigateLesson(levelId, lesson.id)}
                        className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer ${
                          isCompleted
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                            : 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-amber-500/20'
                        }`}
                      >
                        {isCompleted ? (
                          <>
                            <RotateCcw size={15} />
                            <span>Review Lesson</span>
                          </>
                        ) : (
                          <>
                            <Play size={15} className="fill-current" />
                            <span>Start Lesson</span>
                            <ArrowRight size={15} />
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 text-slate-400 text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-200/70">
                        <Lock size={14} />
                        <span>Complete previous</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
