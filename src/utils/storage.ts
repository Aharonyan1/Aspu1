import { DEFAULT_QUESTIONS, TOPICS } from '../data/questions';
import { Question, QuizAttemptResult } from '../types/optics';

const QUESTIONS_STORAGE_KEY = 'optics8_questions_v1';
const HISTORY_STORAGE_KEY = 'optics8_history_v1';

export function isValidQuestion(candidate: unknown): candidate is Question {
  if (!candidate || typeof candidate !== 'object') return false;
  const q = candidate as Partial<Question>;
  return (
    typeof q.id === 'string' &&
    q.id.trim().length > 0 &&
    typeof q.topic === 'string' &&
    Object.prototype.hasOwnProperty.call(TOPICS, q.topic) &&
    (q.difficulty === 'easy' ||
      q.difficulty === 'medium' ||
      q.difficulty === 'hard') &&
    typeof q.prompt === 'string' &&
    q.prompt.trim().length > 0 &&
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.options.every((opt) => typeof opt === 'string' && opt.trim().length > 0) &&
    (q.correctIndex === 0 ||
      q.correctIndex === 1 ||
      q.correctIndex === 2 ||
      q.correctIndex === 3) &&
    typeof q.explanation === 'string' &&
    q.explanation.trim().length > 0 &&
    typeof q.formula === 'string' &&
    !!q.diagram &&
    typeof q.diagram === 'object'
  );
}

function isValidAttemptResult(
  candidate: unknown
): candidate is QuizAttemptResult {
  if (!candidate || typeof candidate !== 'object') return false;
  const a = candidate as Partial<QuizAttemptResult>;
  return (
    typeof a.id === 'string' &&
    typeof a.completedAt === 'string' &&
    typeof a.score === 'number' &&
    typeof a.maxScore === 'number' &&
    typeof a.correctCount === 'number' &&
    typeof a.wrongCount === 'number' &&
    !!a.grade &&
    typeof a.grade === 'object' &&
    typeof a.grade.label === 'string' &&
    Array.isArray(a.answers) &&
    Array.isArray(a.topicAnalysis) &&
    Array.isArray(a.difficultyAnalysis) &&
    Array.isArray(a.weakTopics) &&
    Array.isArray(a.questionSnapshots) &&
    a.questionSnapshots.every(isValidQuestion)
  );
}

export function loadQuestions(): Question[] {
  try {
    const raw = window.localStorage.getItem(QUESTIONS_STORAGE_KEY);
    if (!raw) return DEFAULT_QUESTIONS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_QUESTIONS;
    const valid = parsed.filter(isValidQuestion);
    return valid.length >= 1 ? valid : DEFAULT_QUESTIONS;
  } catch {
    return DEFAULT_QUESTIONS;
  }
}

export function saveQuestions(questions: Question[]): void {
  try {
    window.localStorage.setItem(
      QUESTIONS_STORAGE_KEY,
      JSON.stringify(questions)
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetQuestionsToDefault(): Question[] {
  try {
    window.localStorage.removeItem(QUESTIONS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_QUESTIONS;
}

export function loadAttemptHistory(): QuizAttemptResult[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidAttemptResult);
  } catch {
    return [];
  }
}

export function saveAttemptHistory(history: QuizAttemptResult[]): void {
  try {
    window.localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(history.slice(0, 30))
    );
  } catch {
    // Ignore storage errors
  }
}

export function clearAttemptHistory(): void {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function formatArmenianDate(iso: string): string {
  try {
    const date = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} · ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  } catch {
    return iso;
  }
}
