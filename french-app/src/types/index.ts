export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface VocabItem {
  french: string;
  english: string;
  example?: string;
  exampleTranslation?: string;
  pronunciation?: string;
}

export interface GrammarRule {
  title: string;
  explanation: string;
  examples: { french: string; english: string }[];
}

export interface Exercise {
  id: string;
  type: 'multiple-choice' | 'fill-blank' | 'translation' | 'matching';
  prompt: string;
  options?: string[];
  answer: string | string[];
  hint?: string;
  explanation?: string;
}

export interface Lesson {
  id: string;
  level: CEFRLevel;
  unit: number;
  title: string;
  subtitle: string;
  objectives: string[];
  vocabulary: VocabItem[];
  grammar: GrammarRule[];
  exercises: Exercise[];
}

export interface UserProgress {
  currentLevel: CEFRLevel;
  completedLessons: string[];
  lessonScores: Record<string, number>;
  totalXP: number;
  streak: number;
  lastStudied: string | null;
}
