export enum Difficulty {
  EASY = 'Dễ',
  MEDIUM = 'Trung bình',
  HARD = 'Khó'
}

export interface Subject {
  id: string;
  name: string;
  icon: string;
  description: string;
  questionsCount: number;
}

export interface CrosswordWord {
  id: string;
  answer: string;
  clue: string;
  row: number;
  col: number;
  orientation: 'across' | 'down';
  explanation?: string;
}

export interface CrosswordPuzzle {
  id: string;
  subjectId: string;
  title: string;
  difficulty: Difficulty;
  words: CrosswordWord[];
}

export interface GameSession {
  id: string;
  puzzleId: string;
  subjectId: string;
  score: number;
  totalWords: number;
  correctWords: number;
  timeSpent: number;
  date: string;
}

export interface UserProgress {
  totalAttempts: number;
  averageScore: number;
  streakDays: number;
  weakTopics: string[];
  medals: string[];
}

export interface AppSettings {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  autoSave: boolean;
  geminiApiKey: string;
  selectedModel: string;
}
