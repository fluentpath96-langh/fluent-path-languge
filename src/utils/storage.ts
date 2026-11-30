import type { Lesson, LevelId, UserProgress } from '../types/lesson';
import { ALL_LEVEL_IDS } from './lessonLoader';

const STORAGE_KEY = 'deutsch_lernen_progress_v1';

// In-memory fallback if localStorage is unavailable (e.g. private mode, quota exceeded, disabled cookies)
let inMemoryStore: UserProgress = {
  completedLessons: {},
  lastLesson: null,
  unlockedOverride: false,
};

let isLocalStorageAvailable = true;

try {
  if (typeof window === 'undefined' || !window.localStorage) {
    isLocalStorageAvailable = false;
  } else {
    const testKey = '__storage_test__';
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
  }
} catch {
  isLocalStorageAvailable = false;
}

/**
 * Safely load progress from localStorage or memory fallback
 */
export function loadProgress(): UserProgress {
  if (!isLocalStorageAvailable) {
    return { ...inMemoryStore };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        completedLessons: {},
        lastLesson: null,
        unlockedOverride: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      completedLessons: parsed.completedLessons || {},
      lastLesson: parsed.lastLesson || null,
      unlockedOverride: Boolean(parsed.unlockedOverride),
    };
  } catch (err) {
    console.warn('[Storage] Error reading localStorage, falling back to memory store:', err);
    return { ...inMemoryStore };
  }
}

/**
 * Safely persist progress to localStorage and memory fallback
 */
export function saveProgress(progress: UserProgress): void {
  inMemoryStore = { ...progress };

  if (!isLocalStorageAvailable) return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (err) {
    console.warn('[Storage] Error writing to localStorage:', err);
  }
}

/**
 * Record a completed lesson and score
 */
export function recordLessonCompletion(
  lessonId: string,
  level: LevelId,
  score: number
): UserProgress {
  const current = loadProgress();
  const normalizedId = lessonId.toLowerCase();

  const prevRecord = current.completedLessons[normalizedId];
  // Keep the best score achieved
  const bestScore = prevRecord ? Math.max(prevRecord.score, score) : score;

  const updated: UserProgress = {
    ...current,
    completedLessons: {
      ...current.completedLessons,
      [normalizedId]: {
        score: bestScore,
        completedAt: new Date().toISOString(),
      },
    },
    lastLesson: {
      level,
      lessonId: normalizedId,
    },
  };

  saveProgress(updated);
  return updated;
}

/**
 * Update the last viewed lesson
 */
export function updateLastLesson(level: LevelId, lessonId: string): void {
  const current = loadProgress();
  saveProgress({
    ...current,
    lastLesson: { level, lessonId: lessonId.toLowerCase() },
  });
}

/**
 * Toggle the placement/skip ahead override mode
 */
export function toggleUnlockOverride(): boolean {
  const current = loadProgress();
  const newValue = !current.unlockedOverride;
  saveProgress({
    ...current,
    unlockedOverride: newValue,
  });
  return newValue;
}

/**
 * Reset all progress back to fresh state
 */
export function resetAllProgress(): UserProgress {
  const fresh: UserProgress = {
    completedLessons: {},
    lastLesson: null,
    unlockedOverride: false,
  };
  saveProgress(fresh);
  return fresh;
}

/**
 * Calculates level completion percentage (0 - 100)
 */
export function getLevelCompletionPercentage(
  lessonsInLevel: Lesson[],
  progress: UserProgress
): number {
  if (lessonsInLevel.length === 0) return 0;
  const completedCount = lessonsInLevel.filter(
    (l) => progress.completedLessons[l.id.toLowerCase()]
  ).length;
  return Math.round((completedCount / lessonsInLevel.length) * 100);
}

/**
 * Determine if a level is unlocked.
 * A1 is always unlocked.
 * Higher levels unlock when the previous level is >= 80% completed,
 * OR if the unlock override is turned on.
 */
export function isLevelUnlocked(
  levelId: LevelId,
  allLessonsByLevel: Record<LevelId, Lesson[]>,
  progress: UserProgress
): boolean {
  if (progress.unlockedOverride) return true;
  if (levelId === 'A1') return true;

  const levelOrder: LevelId[] = ALL_LEVEL_IDS;
  const currentIndex = levelOrder.indexOf(levelId);
  if (currentIndex <= 0) return true;

  const previousLevel = levelOrder[currentIndex - 1];
  const prevLessons = allLessonsByLevel[previousLevel] || [];

  // If previous level has no lessons yet (coming soon), don't lock higher levels arbitrarily if previous is empty
  if (prevLessons.length === 0) {
    return false;
  }

  const prevPercentage = getLevelCompletionPercentage(prevLessons, progress);
  return prevPercentage >= 80;
}

/**
 * Determine if an individual lesson inside a level is unlocked.
 * - If unlockOverride is true -> unlocked.
 * - The first lesson of any unlocked level is unlocked.
 * - Subsequent lessons unlock if the preceding lesson was completed (score recorded).
 */
export function isLessonUnlocked(
  lessonId: string,
  _levelId: LevelId,
  lessonsInLevel: Lesson[],
  progress: UserProgress
): boolean {
  if (progress.unlockedOverride) return true;

  const index = lessonsInLevel.findIndex(
    (l) => l.id.toLowerCase() === lessonId.toLowerCase()
  );
  if (index <= 0) return true; // First lesson is always unlocked

  // Check if the previous lesson in sequence has been completed
  const prevLesson = lessonsInLevel[index - 1];
  return Boolean(progress.completedLessons[prevLesson.id.toLowerCase()]);
}

/**
 * Returns overall statistics across all levels
 */
export function getOverallProgressStats(
  allLessonsByLevel: Record<LevelId, Lesson[]>,
  progress: UserProgress
): {
  completedCount: number;
  totalLessons: number;
  overallPercentage: number;
  averageScore: number;
} {
  const allLessons = Object.values(allLessonsByLevel).flat();
  const totalLessons = allLessons.length;
  if (totalLessons === 0) {
    return { completedCount: 0, totalLessons: 0, overallPercentage: 0, averageScore: 0 };
  }

  const completedEntries = Object.values(progress.completedLessons);
  const completedCount = allLessons.filter(
    (l) => progress.completedLessons[l.id.toLowerCase()]
  ).length;

  const totalScore = completedEntries.reduce((acc, curr) => acc + (curr.score || 0), 0);
  const averageScore = completedEntries.length > 0
    ? Math.round(totalScore / completedEntries.length)
    : 0;

  const overallPercentage = Math.round((completedCount / totalLessons) * 100);

  return {
    completedCount,
    totalLessons,
    overallPercentage,
    averageScore,
  };
}
