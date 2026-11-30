export type LevelId = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface VocabularyItem {
  de: string;
  en: string;
  ur?: string; // Optional Urdu translation
  example_de?: string;
  example_en?: string;
  example_ur?: string; // Optional Urdu translation for example
  image?: string;
}

export interface GrammarExample {
  de: string;
  en: string;
  ur?: string; // Optional Urdu translation
}

export interface GrammarItem {
  title: string;
  title_ur?: string; // Optional Urdu title
  explanation: string;
  explanation_ur?: string; // Optional Urdu explanation
  examples: GrammarExample[];
}

export interface DialogueLine {
  speaker: string;
  de: string;
  en: string;
  ur?: string; // Optional Urdu translation
}

export interface BaseExercise {
  explanation?: string;
  explanation_ur?: string; // Optional Urdu explanation
  hint_ur?: string; // Optional Urdu hint
}

export interface MultipleChoiceExercise extends BaseExercise {
  type: 'multiple-choice';
  question: string;
  options: string[];
  answer: string;
}

export interface FillBlankExercise extends BaseExercise {
  type: 'fill-blank';
  sentence: string;
  answer: string;
}

export interface TranslateExercise extends BaseExercise {
  type: 'translate';
  prompt: string;
  answer: string;
  acceptable?: string[];
}

export type Exercise = MultipleChoiceExercise | FillBlankExercise | TranslateExercise;

export interface Lesson {
  id: string;
  level: LevelId;
  title: string;
  title_ur?: string; // Optional Urdu title
  goal: string;
  goal_ur?: string; // Optional Urdu goal
  estimatedMinutes: number;
  image?: string;
  vocabulary: VocabularyItem[];
  grammar: GrammarItem[];
  dialogue: DialogueLine[];
  exercises: Exercise[];
}

export interface LevelInfo {
  id: LevelId;
  name: string;
  germanTitle: string;
  cefr: string;
  description: string;
  color: {
    badge: string;
    border: string;
    bg: string;
    accent: string;
    gradient: string;
    text: string;
  };
  sampleTopics: string[];
}

export interface UserProgress {
  completedLessons: Record<string, { score: number; completedAt: string }>;
  lastLesson: { level: LevelId; lessonId: string } | null;
  unlockedOverride: boolean;
}
