import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Lock,
  Play,
  Sparkles,
  Unlock,
  Volume2,
} from 'lucide-react';
import type { Lesson, LevelId, UserProgress } from '../types/lesson';
import { ALL_LEVEL_IDS, LEVEL_METADATA } from '../utils/lessonLoader';
import {
  getLevelCompletionPercentage,
  getOverallProgressStats,
  isLevelUnlocked,
} from '../utils/storage';
import { UrduText } from '../components/UrduText';

interface HomePageProps {
  lessonsByLevel: Record<LevelId, Lesson[]>;
  progress: UserProgress;
  onNavigateLevel: (levelId: LevelId) => void;
  onNavigateLesson: (levelId: LevelId, lessonId: string) => void;
  onToggleOverride: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  lessonsByLevel,
  progress,
  onNavigateLevel,
  onNavigateLesson,
  onToggleOverride,
}) => {
  const stats = getOverallProgressStats(lessonsByLevel, progress);

  // Find next lesson to study: either last visited lesson, or the first incomplete lesson
  let targetLesson: { level: LevelId; lesson: Lesson } | null = null;

  if (progress.lastLesson) {
    const list = lessonsByLevel[progress.lastLesson.level] || [];
    const found = list.find((l) => l.id.toLowerCase() === progress.lastLesson?.lessonId.toLowerCase());
    if (found) {
      targetLesson = { level: progress.lastLesson.level, lesson: found };
    }
  }

  // If no last lesson or completed, find first uncompleted lesson in the earliest unlocked level
  if (!targetLesson) {
    for (const lvl of ALL_LEVEL_IDS) {
      const lessons = lessonsByLevel[lvl] || [];
      const incomplete = lessons.find((l) => !progress.completedLessons[l.id.toLowerCase()]);
      if (incomplete) {
        targetLesson = { level: lvl, lesson: incomplete };
        break;
      }
    }
  }

  // Fallback to first A1 lesson if available
  if (!targetLesson && (lessonsByLevel['A1']?.length || 0) > 0) {
    targetLesson = { level: 'A1', lesson: lessonsByLevel['A1'][0] };
  }

  return (
    <div className="space-y-10 sm:space-y-16 py-4 sm:py-8 min-w-0">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 text-white p-5 sm:p-8 md:p-12 lg:p-16 shadow-xl">
        {/* Decorative Flag Accents */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-72 sm:w-96 h-72 sm:h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-72 sm:w-96 h-72 sm:h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4 sm:space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-[11px] sm:text-xs font-semibold backdrop-blur-xs">
            <Sparkles size={14} className="text-amber-400 shrink-0" />
            <span className="truncate">Master German with Confidence • A1 to C2</span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] sm:leading-[1.1] text-white">
            Learn German from your first <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-amber-400">»Hallo«</span> to native fluency.
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-2xl font-normal">
            A production-ready, interactive learning engine structured around the official European CEFR standard. Build vocabulary, conquer German grammar rules, listen to natural pronunciation, and test your mastery.
          </p>

          <UrduText
            text="جرمن زبان بنیادی سطح (A1) سے مکمل روانی (C2) تک سیکھیں۔ الفاظ کا ذخیرہ، قواعد اور تلفظ کے ساتھ۔"
            className="text-amber-200/90 text-xs sm:text-base border-r-2 border-amber-400 pr-3"
          />

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
            {targetLesson ? (
              <button
                type="button"
                onClick={() => onNavigateLesson(targetLesson.level, targetLesson.lesson.id)}
                className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm sm:text-base shadow-lg shadow-amber-500/25 active:scale-95 transition-all cursor-pointer w-full sm:w-auto"
              >
                <Play size={18} className="fill-current shrink-0" />
                <span>
                  {progress.lastLesson ? 'Continue Learning' : 'Start Learning (A1)'}
                </span>
                <ArrowRight size={18} className="shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateLevel('A1')}
                className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm sm:text-base shadow-lg active:scale-95 transition-all cursor-pointer w-full sm:w-auto"
              >
                <Play size={18} className="fill-current shrink-0" />
                <span>Start Learning</span>
                <ArrowRight size={18} className="shrink-0" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigateLevel('A1')}
              className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm sm:text-base border border-white/20 backdrop-blur-xs transition-all cursor-pointer w-full sm:w-auto"
            >
              <BookOpen size={18} className="shrink-0" />
              <span>Browse Syllabus</span>
            </button>
          </div>

          {/* Current Lesson Banner if active */}
          {targetLesson && (
            <div className="pt-2 sm:pt-4 flex flex-col gap-1 text-xs text-amber-200/90 bg-white/5 border border-white/10 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl max-w-lg min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-bold px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 uppercase text-[10px] shrink-0">
                  {targetLesson.level}
                </span>
                <span className="truncate">
                  Next: <strong>{targetLesson.lesson.title}</strong> (~{targetLesson.lesson.estimatedMinutes} min)
                </span>
              </div>
              <UrduText
                text={targetLesson.lesson.title_ur}
                className="text-xs text-amber-300 font-semibold pt-0.5 truncate"
              />
            </div>
          )}
        </div>
      </section>

      {/* Overall Progress Summary Banner */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <CheckCircle2 size={22} className="sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xl sm:text-2xl font-black text-slate-900 truncate">
              {stats.completedCount} <span className="text-xs font-normal text-slate-400">/ {stats.totalLessons}</span>
            </p>
            <p className="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">
              Lessons Completed
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Award size={22} className="sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xl sm:text-2xl font-black text-slate-900 truncate">
              {stats.averageScore > 0 ? `${stats.averageScore}%` : '—'}
            </p>
            <p className="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">
              Average Quiz Score
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <GraduationCap size={22} className="sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xl sm:text-2xl font-black text-slate-900 truncate">6 Levels</p>
            <p className="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">
              A1 to C2 Framework
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <Volume2 size={22} className="sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xl sm:text-2xl font-black text-slate-900 truncate">Web Speech</p>
            <p className="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">
              Native German Audio
            </p>
          </div>
        </div>
      </section>

      {/* Placement / Skip Ahead Override Banner */}
      <section className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-amber-900 text-sm">Already speak some German?</span>
            <span className="text-[10px] uppercase font-bold bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded-full shrink-0">
              Placement Override
            </span>
          </div>
          <p className="text-xs text-amber-800/80 max-w-xl leading-relaxed">
            Levels unlock sequentially after completing 80% of the previous level. If you already have German experience, toggle placement mode to explore any level right away.
          </p>
          <UrduText
            text="اگر آپ پہلے سے کچھ جرمن جانتے ہیں تو پلیسمنٹ اوور رائیڈ کے ذریعے کسی بھی لیول کے اسباق فوری کھول سکتے ہیں۔"
            className="text-xs text-amber-900/80 pt-1"
          />
        </div>
        <button
          type="button"
          onClick={onToggleOverride}
          className={`shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
            progress.unlockedOverride
              ? 'bg-amber-600 text-white shadow-sm hover:bg-amber-700'
              : 'bg-white text-slate-800 border border-amber-300 hover:bg-amber-100'
          }`}
        >
          {progress.unlockedOverride ? <Unlock size={15} /> : <Lock size={15} />}
          <span>{progress.unlockedOverride ? 'Override Active (All Unlocked)' : 'Enable Placement Override'}</span>
        </button>
      </section>

      {/* The 6 Levels (A1 - C2) Cards */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              German CEFR Learning Path
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Select a proficiency level to view its curriculum and lessons.
            </p>
          </div>
          <div className="text-xs font-semibold text-slate-400">
            6 Levels • Progressive Difficulty
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ALL_LEVEL_IDS.map((lvl) => {
            const meta = LEVEL_METADATA[lvl];
            const lessons = lessonsByLevel[lvl] || [];
            const isUnlocked = isLevelUnlocked(lvl, lessonsByLevel, progress);
            const percentage = getLevelCompletionPercentage(lessons, progress);

            return (
              <div
                key={lvl}
                className={`relative rounded-3xl border bg-white p-5 sm:p-6 transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-xs ${
                  isUnlocked
                    ? 'border-slate-200 hover:border-amber-400 hover:shadow-lg cursor-pointer group'
                    : 'border-slate-200/60 bg-slate-50/50 opacity-90'
                }`}
                onClick={() => isUnlocked && onNavigateLevel(lvl)}
              >
                {/* Top Badge and Status */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-black text-slate-900 tracking-tight">
                        {lvl}
                      </span>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.color.badge}`}>
                        {meta.name}
                      </span>
                    </div>

                    {isUnlocked ? (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        <span>Unlocked</span>
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200 flex items-center gap-1">
                        <Lock size={12} />
                        <span>Locked</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-slate-800 text-base mb-1">
                    {meta.germanTitle}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4 line-clamp-3">
                    {meta.description}
                  </p>

                  {/* Sample Topics Pills */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {meta.sampleTopics.slice(0, 3).map((topic, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom Meta & Progress */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600">
                      {lessons.length > 0 ? `${lessons.length} Lessons Available` : 'Coming Soon'}
                    </span>
                    {lessons.length > 0 && (
                      <span className="font-bold text-slate-900">{percentage}%</span>
                    )}
                  </div>

                  {lessons.length > 0 ? (
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-500 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-400 italic">
                      Ready for content drop in /content/{lvl.toLowerCase()}/
                    </div>
                  )}

                  <div className="pt-1">
                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigateLevel(lvl);
                        }}
                        className="w-full py-2.5 rounded-xl font-bold text-xs bg-slate-900 group-hover:bg-amber-600 text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>{lessons.length > 0 ? 'Open Level Lessons' : 'View Syllabus'}</span>
                        <ArrowRight size={14} />
                      </button>
                    ) : (
                      <div className="w-full py-2 text-center text-xs text-slate-400 flex items-center justify-center gap-1 font-medium">
                        <Lock size={12} />
                        <span>Complete 80% of prior level to unlock</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
