import type { Lesson, LevelId, LevelInfo } from '../types/lesson';

// Auto-discover all lesson JSON files using Vite's glob import
// Adding any new JSON file in /content/<level>/ requires ZERO code changes!
let lessonModules: Record<string, unknown> = {};
try {
  lessonModules = import.meta.glob(
    ['/content/**/*.json', '../../content/**/*.json'],
    { eager: true }
  );
} catch {
  // Running in pure node/test runner without Vite compiler
}

export interface LessonLoadError {
  path: string;
  id?: string;
  error: string;
}

export const LEVEL_METADATA: Record<LevelId, LevelInfo> = {
  A1: {
    id: 'A1',
    name: 'Beginner',
    germanTitle: 'Anfänger',
    cefr: 'Breakthrough / Starter',
    description: 'Learn foundational everyday expressions, greetings, basic questions, and simple daily interactions.',
    color: {
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      border: 'hover:border-emerald-500',
      bg: 'bg-emerald-50/50',
      accent: 'emerald',
      gradient: 'from-emerald-500 to-teal-600',
      text: 'text-emerald-700',
    },
    sampleTopics: ['Greetings & Introductions', 'Café & Ordering', 'Family & Friends', 'Numbers & Time'],
  },
  A2: {
    id: 'A2',
    name: 'Elementary',
    germanTitle: 'Grundlegende Kenntnisse',
    cefr: 'Waystage / Basic',
    description: 'Communicate in simple, routine tasks, personal background, local geography, and immediate needs.',
    color: {
      badge: 'bg-blue-100 text-blue-800 border-blue-300',
      border: 'hover:border-blue-500',
      bg: 'bg-blue-50/50',
      accent: 'blue',
      gradient: 'from-blue-500 to-cyan-600',
      text: 'text-blue-700',
    },
    sampleTopics: ['Shopping & Prices', 'Public Transport', 'Health & Body', 'Past Tense (Perfekt)'],
  },
  B1: {
    id: 'B1',
    name: 'Intermediate',
    germanTitle: 'Fortgeschrittene Sprachverwendung',
    cefr: 'Threshold / Independent',
    description: 'Handle most travel situations, describe experiences, dreams, hopes, ambitions, and briefly justify opinions.',
    color: {
      badge: 'bg-amber-100 text-amber-800 border-amber-300',
      border: 'hover:border-amber-500',
      bg: 'bg-amber-50/50',
      accent: 'amber',
      gradient: 'from-amber-500 to-orange-600',
      text: 'text-amber-700',
    },
    sampleTopics: ['Workplace & Career', 'German Culture & Habits', 'Expressing Opinions', 'Subordinate Clauses'],
  },
  B2: {
    id: 'B2',
    name: 'Upper-Intermediate',
    germanTitle: 'Selbständige Sprachverwendung',
    cefr: 'Vantage / Fluent',
    description: 'Understand complex technical articles, interact with native speakers with fluency and spontaneity without strain.',
    color: {
      badge: 'bg-purple-100 text-purple-800 border-purple-300',
      border: 'hover:border-purple-500',
      bg: 'bg-purple-50/50',
      accent: 'purple',
      gradient: 'from-purple-500 to-indigo-600',
      text: 'text-purple-700',
    },
    sampleTopics: ['Debates & Media', 'Business German', 'Passive Voice & Konjunktiv II', 'Complex Idioms'],
  },
  C1: {
    id: 'C1',
    name: 'Advanced',
    germanTitle: 'Fachkundige Sprachkenntnisse',
    cefr: 'Effective Operational Proficiency',
    description: 'Express ideas fluently and spontaneously, use language flexibly for social, academic, and professional purposes.',
    color: {
      badge: 'bg-rose-100 text-rose-800 border-rose-300',
      border: 'hover:border-rose-500',
      bg: 'bg-rose-50/50',
      accent: 'rose',
      gradient: 'from-rose-500 to-pink-600',
      text: 'text-rose-700',
    },
    sampleTopics: ['Academic Essays', 'Literary Analysis', 'Nuanced Arguments', 'Stylistic Subtleties'],
  },
  C2: {
    id: 'C2',
    name: 'Mastery',
    germanTitle: 'Annähernd muttersprachliche Kenntnisse',
    cefr: 'Mastery / Bilingual Proficiency',
    description: 'Understand virtually everything heard or read, summarize information from different sources, express nuances with precision.',
    color: {
      badge: 'bg-violet-100 text-violet-800 border-violet-300',
      border: 'hover:border-violet-500',
      bg: 'bg-violet-50/50',
      accent: 'violet',
      gradient: 'from-violet-600 to-fuchsia-700',
      text: 'text-violet-700',
    },
    sampleTopics: ['Dialects & Nuances', 'Legal & Scientific German', 'Humor & Satire', 'Native Polish'],
  },
};

export const ALL_LEVEL_IDS: LevelId[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const optStr = (val: unknown): string | undefined => {
  if (typeof val === 'string' && val.trim().length > 0) {
    return val.trim();
  }
  return undefined;
};

// Validate raw JSON into Lesson structure safely
export function validateLesson(raw: unknown, filePath: string): { lesson?: Lesson; error?: string } {
  if (!raw || typeof raw !== 'object') {
    return { error: `File at ${filePath} does not contain a JSON object.` };
  }

  // Handle module export wrappers if any
  const data = (raw as { default?: unknown }).default ?? raw;

  if (typeof data !== 'object' || data === null) {
    return { error: `Invalid content structure in ${filePath}` };
  }

  const d = data as Record<string, unknown>;

  if (typeof d.id !== 'string' || !d.id.trim()) {
    return { error: `Missing or invalid 'id' in ${filePath}` };
  }

  const rawLevel = typeof d.level === 'string' ? d.level.toUpperCase().trim() : '';
  if (!ALL_LEVEL_IDS.includes(rawLevel as LevelId)) {
    return { error: `Invalid level '${d.level}' in ${filePath}. Must be one of: ${ALL_LEVEL_IDS.join(', ')}` };
  }

  if (typeof d.title !== 'string') {
    return { error: `Missing 'title' string in ${filePath}` };
  }

  if (typeof d.goal !== 'string') {
    return { error: `Missing 'goal' string in ${filePath}` };
  }

  if (!Array.isArray(d.vocabulary)) {
    return { error: `Vocabulary must be an array in ${filePath}` };
  }

  if (!Array.isArray(d.grammar)) {
    return { error: `Grammar must be an array in ${filePath}` };
  }

  if (!Array.isArray(d.dialogue)) {
    return { error: `Dialogue must be an array in ${filePath}` };
  }

  if (!Array.isArray(d.exercises)) {
    return { error: `Exercises must be an array in ${filePath}` };
  }

  const lesson: Lesson = {
    id: d.id.trim(),
    level: rawLevel as LevelId,
    title: d.title.trim(),
    title_ur: optStr(d.title_ur),
    goal: d.goal.trim(),
    goal_ur: optStr(d.goal_ur),
    estimatedMinutes: typeof d.estimatedMinutes === 'number' ? d.estimatedMinutes : 10,
    image: optStr(d.image),
    vocabulary: d.vocabulary.map((v) => {
      const rec = v as Record<string, unknown>;
      return {
        de: String(rec?.de || ''),
        en: String(rec?.en || ''),
        ur: optStr(rec?.ur),
        example_de: optStr(rec?.example_de),
        example_en: optStr(rec?.example_en),
        example_ur: optStr(rec?.example_ur),
        image: optStr(rec?.image),
      };
    }),
    grammar: d.grammar.map((g) => {
      const rec = g as Record<string, unknown>;
      return {
        title: String(rec?.title || ''),
        title_ur: optStr(rec?.title_ur),
        explanation: String(rec?.explanation || ''),
        explanation_ur: optStr(rec?.explanation_ur),
        examples: Array.isArray(rec?.examples)
          ? (rec.examples as Array<Record<string, unknown>>).map((ex) => ({
              de: String(ex?.de || ''),
              en: String(ex?.en || ''),
              ur: optStr(ex?.ur),
            }))
          : [],
      };
    }),
    dialogue: d.dialogue.map((dlg) => {
      const rec = dlg as Record<string, unknown>;
      return {
        speaker: String(rec?.speaker || ''),
        de: String(rec?.de || ''),
        en: String(rec?.en || ''),
        ur: optStr(rec?.ur),
      };
    }),
    exercises: d.exercises.map((ex) => {
      const e = ex as Record<string, unknown>;
      const type = String(e?.type || 'multiple-choice');
      const explanation = optStr(e.explanation);
      const explanation_ur = optStr(e.explanation_ur);
      const hint_ur = optStr(e.hint_ur);

      if (type === 'fill-blank') {
        return {
          type: 'fill-blank' as const,
          sentence: String(e.sentence || ''),
          answer: String(e.answer || ''),
          explanation,
          explanation_ur,
          hint_ur,
        };
      } else if (type === 'translate') {
        return {
          type: 'translate' as const,
          prompt: String(e.prompt || ''),
          answer: String(e.answer || ''),
          acceptable: Array.isArray(e.acceptable) ? e.acceptable.map((a) => String(a)) : [],
          explanation,
          explanation_ur,
          hint_ur,
        };
      } else {
        return {
          type: 'multiple-choice' as const,
          question: String(e.question || ''),
          options: Array.isArray(e.options) ? e.options.map((o) => String(o)) : [],
          answer: String(e.answer || ''),
          explanation,
          explanation_ur,
          hint_ur,
        };
      }
    }),
  };

  return { lesson };
}

// In-memory cache of parsed lessons and validation errors
const parsedLessons: Record<string, Lesson> = {};
const lessonErrors: Record<string, LessonLoadError> = {};

// Parse all discovered JSON modules at runtime
for (const [path, moduleContent] of Object.entries(lessonModules)) {
  const result = validateLesson(moduleContent, path);
  if (result.lesson) {
    parsedLessons[result.lesson.id.toLowerCase()] = result.lesson;
  } else if (result.error) {
    console.warn(`[LessonLoader] Skipping invalid lesson at ${path}:`, result.error);
    lessonErrors[path] = {
      path,
      error: result.error,
    };
  }
}

/**
 * Returns all discovered lessons grouped by level ID.
 * Lessons are sorted numerically by their ID suffix if applicable (e.g. a1-01, a1-02).
 */
export function getLessonsByLevel(levelId: LevelId): Lesson[] {
  const normalizedLevel = levelId.toUpperCase();
  return Object.values(parsedLessons)
    .filter((lesson) => lesson.level.toUpperCase() === normalizedLevel)
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}

/**
 * Returns a specific lesson by ID (case-insensitive) or undefined.
 */
export function getLesson(lessonId: string): Lesson | undefined {
  return parsedLessons[lessonId.toLowerCase()];
}

/**
 * Returns any parsing errors that occurred during discovery.
 */
export function getLessonErrors(): LessonLoadError[] {
  return Object.values(lessonErrors);
}

/**
 * Returns total count of all available lessons across all levels.
 */
export function getTotalLessonCount(): number {
  return Object.keys(parsedLessons).length;
}

/**
 * Helper to build public image path with graceful placeholder handling.
 */
export function getLessonImagePath(levelId: string, lessonId: string, filename?: string): string {
  if (!filename) return '';
  return `/images/lessons/${levelId.toLowerCase()}/${lessonId.toLowerCase()}/${filename}`;
}
