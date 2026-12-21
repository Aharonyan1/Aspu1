export type TopicId =
  | 'reflection'
  | 'refraction'
  | 'snell'
  | 'plane_mirror'
  | 'spherical_mirror'
  | 'thin_lens';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type DiagramType =
  | 'reflection'
  | 'corner_mirror'
  | 'refraction'
  | 'plane_mirror'
  | 'spherical_mirror'
  | 'thin_lens';

export interface DiagramConfig {
  type: DiagramType;
  angleInc?: number;
  showSurfaceAngle?: boolean;
  n1?: number;
  n2?: number;
  medium1Label?: string;
  medium2Label?: string;
  showCritical?: boolean;
  objectDist?: number;
  mirrorType?: 'concave' | 'convex';
  lensType?: 'converging' | 'diverging';
  focalLength?: number;
  unitLabel?: string;
  hideResultRay?: boolean;
}

export interface Question {
  id: string;
  topic: TopicId;
  difficulty: Difficulty;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  formula: string;
  diagram: DiagramConfig;
  isCustom?: boolean;
}

export interface TopicMeta {
  id: TopicId;
  label: string;
  shortLabel: string;
  formula: string;
  studyTip: string;
}

export interface AnswerRecord {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  points: number;
  topic: TopicId;
  difficulty: Difficulty;
}

export interface TopicAnalysis {
  topic: TopicId;
  label: string;
  total: number;
  correct: number;
  wrong: number;
  accuracy: number;
  studyTip: string;
}

export interface DifficultyAnalysis {
  difficulty: Difficulty;
  label: string;
  total: number;
  correct: number;
  wrong: number;
}

export interface GradeSummary {
  label: string;
  description: string;
  tenPointEquivalent: number;
  level: 'excellent' | 'good' | 'satisfactory' | 'review';
}

export interface QuizAttemptResult {
  id: string;
  completedAt: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  score: number;
  maxScore: number;
  percentage: number;
  grade: GradeSummary;
  answers: AnswerRecord[];
  topicAnalysis: TopicAnalysis[];
  difficultyAnalysis: DifficultyAnalysis[];
  weakTopics: TopicAnalysis[];
  questionSnapshots: Question[];
}

export type AppView = 'home' | 'quiz' | 'results' | 'lab' | 'teacher';
