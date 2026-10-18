// ============================================================
// CODE TO WAKE — Data Index
// ============================================================
import { mcqQuestions } from './mcqQuestions';
import { outputPredictionQuestions } from './outputPredictionQuestions';
import { debuggingQuestions } from './debuggingQuestions';
import { systemDesignQuestions } from './systemDesignQuestions';
import { Question, ChallengeType, Difficulty } from '../types';

// Unified question pool
const allQuestions: Question[] = [
  ...mcqQuestions,
  ...outputPredictionQuestions,
  ...debuggingQuestions,
  ...systemDesignQuestions,
];

/**
 * Get a random question by type and difficulty.
 * Falls back to a different difficulty if none found.
 */
export function getRandomQuestion(
  type: ChallengeType,
  difficulty: Difficulty
): Question | null {
  // Filter by exact match first
  let pool = allQuestions.filter(
    (q) => q.type === type && q.difficulty === difficulty
  );

  // Fallback: same type, any difficulty
  if (pool.length === 0) {
    pool = allQuestions.filter((q) => q.type === type);
  }

  // If still no questions (e.g., code_puzzle/dsa without backend), fall back to MCQ
  if (pool.length === 0) {
    pool = allQuestions.filter(
      (q) => q.type === 'mcq' && q.difficulty === difficulty
    );
  }

  if (pool.length === 0) {
    pool = mcqQuestions; // Last resort: any MCQ
  }

  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex] || null;
}

/**
 * Get a fallback question (MCQ or Output Prediction — always works offline).
 */
export function getOfflineFallbackQuestion(difficulty: Difficulty): Question {
  const offlineTypes: ChallengeType[] = ['mcq', 'output_prediction'];
  const pool = allQuestions.filter(
    (q) =>
      offlineTypes.includes(q.type as ChallengeType) &&
      q.difficulty === difficulty
  );
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex] || mcqQuestions[0];
}

/**
 * Get question counts by type and difficulty.
 */
export function getQuestionStats(): Record<string, number> {
  const stats: Record<string, number> = {};
  for (const q of allQuestions) {
    const key = `${q.type}_${q.difficulty}`;
    stats[key] = (stats[key] || 0) + 1;
  }
  stats.total = allQuestions.length;
  return stats;
}

export {
  mcqQuestions,
  outputPredictionQuestions,
  debuggingQuestions,
  systemDesignQuestions,
  allQuestions,
};
