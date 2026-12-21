import {
  AnswerRecord,
  Difficulty,
  DifficultyAnalysis,
  GradeSummary,
  Question,
  QuizAttemptResult,
  TopicAnalysis,
  TopicId,
} from '../types/optics';
import { DIFFICULTY_META, TOPIC_ORDER, TOPICS } from '../data/questions';

export const POINTS_PER_CORRECT = 2;
export const QUESTIONS_PER_ATTEMPT = 10;
export const MAX_ATTEMPT_SCORE = QUESTIONS_PER_ATTEMPT * POINTS_PER_CORRECT; // 20

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Selects exactly 10 questions (or fewer if pool < 10) balanced across topics
 * and difficulty tiers, then strictly sorts them from easy -> medium -> hard.
 */
export function buildAttemptQuestions(
  pool: Question[],
  count: number = QUESTIONS_PER_ATTEMPT
): Question[] {
  if (pool.length <= count) {
    return [...pool].sort(
      (a, b) =>
        DIFFICULTY_META[a.difficulty].rank - DIFFICULTY_META[b.difficulty].rank
    );
  }

  const easy = shuffle(pool.filter((q) => q.difficulty === 'easy'));
  const medium = shuffle(pool.filter((q) => q.difficulty === 'medium'));
  const hard = shuffle(pool.filter((q) => q.difficulty === 'hard'));

  const targetEasy = Math.min(easy.length, 3);
  const targetMedium = Math.min(medium.length, 4);
  const targetHard = Math.min(hard.length, 3);

  const selected: Question[] = [];
  const usedIds = new Set<string>();
  const topicCounts: Record<TopicId, number> = {
    reflection: 0,
    refraction: 0,
    snell: 0,
    plane_mirror: 0,
    spherical_mirror: 0,
    thin_lens: 0,
  };

  const pickWithTopicBalance = (source: Question[], limit: number) => {
    let picked = 0;
    while (picked < limit && selected.length < count) {
      const candidates = source.filter((q) => !usedIds.has(q.id));
      if (candidates.length === 0) break;

      // Prefer topics with the lowest count so every attempt covers all 6 topics nicely
      candidates.sort((a, b) => topicCounts[a.topic] - topicCounts[b.topic]);
      const minCount = topicCounts[candidates[0].topic];
      const tied = candidates.filter((q) => topicCounts[q.topic] === minCount);
      const chosen = tied[Math.floor(Math.random() * tied.length)];

      selected.push(chosen);
      usedIds.add(chosen.id);
      topicCounts[chosen.topic] += 1;
      picked += 1;
    }
  };

  pickWithTopicBalance(easy, targetEasy);
  pickWithTopicBalance(medium, targetMedium);
  pickWithTopicBalance(hard, targetHard);

  // Fill any remaining slots if a difficulty bucket had fewer questions
  if (selected.length < count) {
    const remaining = shuffle(pool.filter((q) => !usedIds.has(q.id)));
    pickWithTopicBalance(remaining, count - selected.length);
  }

  // Strictly order from easy -> medium -> hard
  return selected.sort((a, b) => {
    const diff =
      DIFFICULTY_META[a.difficulty].rank - DIFFICULTY_META[b.difficulty].rank;
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Pure deterministic rule-based answer evaluation.
 * Never uses free-form judgment or external APIs.
 */
export function evaluateAnswer(
  question: Question,
  selectedIndex: number
): AnswerRecord {
  const isCorrect =
    Number.isInteger(selectedIndex) && selectedIndex === question.correctIndex;
  return {
    questionId: question.id,
    selectedIndex,
    correctIndex: question.correctIndex,
    isCorrect,
    points: isCorrect ? POINTS_PER_CORRECT : 0,
    topic: question.topic,
    difficulty: question.difficulty,
  };
}

/**
 * Deterministic grading rubric mapped strictly from numeric score (0..maxScore).
 */
export function calculateGrade(score: number, maxScore: number): GradeSummary {
  const ratio = maxScore > 0 ? score / maxScore : 0;

  if (ratio >= 0.9) {
    return {
      label: 'Գերազանց',
      description:
        'Օպտիկայի օրենքների և բանաձևերի խորը իմացություն։ Պատրաստ ես նաև օլիմպիադային խնդիրների։',
      tenPointEquivalent: ratio === 1 ? 10 : 9,
      level: 'excellent',
    };
  }
  if (ratio >= 0.7) {
    return {
      label: 'Լավ',
      description:
        'Լավ պատրաստվածություն։ Վերանայիր ստորև նշված թեմաները՝ առավելագույն 20 միավորին հասնելու համար։',
      tenPointEquivalent: ratio >= 0.8 ? 8 : 7,
      level: 'good',
    };
  }
  if (ratio >= 0.5) {
    return {
      label: 'Բավարար',
      description:
        'Հիմնական գաղափարները հասկանալի են, սակայն անհրաժեշտ է ամրապնդել բանաձևերի կիրառումը և սխալների վերլուծությունը։',
      tenPointEquivalent: ratio >= 0.6 ? 6 : 5,
      level: 'satisfactory',
    };
  }
  return {
    label: 'Կրկնության կարիք',
    description:
      'Խորհուրդ է տրվում կրկնել օպտիկայի հիմնական օրենքները լաբորատորիայում, ապա նորից փորձել։',
    tenPointEquivalent: Math.max(1, Math.round(ratio * 10)),
    level: 'review',
  };
}

/**
 * Builds complete deterministic attempt result and error analysis.
 */
export function finalizeAttemptResult(
  questions: Question[],
  answers: AnswerRecord[]
): QuizAttemptResult {
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const wrongCount = answers.length - correctCount;
  const score = answers.reduce((sum, a) => sum + a.points, 0);
  const maxScore = questions.length * POINTS_PER_CORRECT;
  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

  const topicAnalysis: TopicAnalysis[] = TOPIC_ORDER.map((topicId) => {
    const topicAnswers = answers.filter((a) => a.topic === topicId);
    const correct = topicAnswers.filter((a) => a.isCorrect).length;
    const wrong = topicAnswers.length - correct;
    const accuracy =
      topicAnswers.length > 0
        ? Math.round((correct / topicAnswers.length) * 100)
        : 0;
    return {
      topic: topicId,
      label: TOPICS[topicId].label,
      total: topicAnswers.length,
      correct,
      wrong,
      accuracy,
      studyTip: TOPICS[topicId].studyTip,
    };
  }).filter((item) => item.total > 0);

  const weakTopics = [...topicAnalysis]
    .filter((t) => t.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong || a.accuracy - b.accuracy);

  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
  const difficultyAnalysis: DifficultyAnalysis[] = difficulties
    .map((difficulty) => {
      const diffAnswers = answers.filter((a) => a.difficulty === difficulty);
      const correct = diffAnswers.filter((a) => a.isCorrect).length;
      return {
        difficulty,
        label: DIFFICULTY_META[difficulty].label,
        total: diffAnswers.length,
        correct,
        wrong: diffAnswers.length - correct,
      };
    })
    .filter((item) => item.total > 0);

  return {
    id: `attempt-${Date.now()}`,
    completedAt: new Date().toISOString(),
    totalQuestions: questions.length,
    correctCount,
    wrongCount,
    score,
    maxScore,
    percentage,
    grade: calculateGrade(score, maxScore),
    answers,
    topicAnalysis,
    difficultyAnalysis,
    weakTopics,
    questionSnapshots: questions,
  };
}
