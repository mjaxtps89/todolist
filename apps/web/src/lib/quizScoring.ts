export type QuestionType =
  | 'single_choice'
  | 'multiple_select'
  | 'true_false'
  | 'fill_blank'
  | 'short_answer';

export type QuizDifficulty = 'easy' | 'medium' | 'hard';
export type QuizStatus = 'draft' | 'published';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  correctAnswers: string[];
  explanation: string;
  subject: string;
  topic: string;
  difficulty: QuizDifficulty;
  points: number;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  subject: string;
  topic: string;
  difficulty: QuizDifficulty;
  timeLimitMin: number;
  passingScore: number; // percentage 0-100
  shuffleQuestions: boolean;
  shuffleAnswers: boolean;
  status: QuizStatus;
  questions: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
}

export type AnswerValue = string | string[];

export interface GradedQuestionResult {
  questionId: string;
  prompt: string;
  topic: string;
  type: QuestionType;
  userAnswer: AnswerValue;
  correctAnswers: string[];
  explanation: string;
  isCorrect: boolean;
  isUnanswered: boolean;
  pointsEarned: number;
  pointsPossible: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  mode: 'quiz' | 'exam' | 'practice' | 'retry';
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  passingScore: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  timeSpentSec: number;
  submittedAt: string;
  results: GradedQuestionResult[];
}

export function isAnswerEmpty(answer: AnswerValue | undefined): boolean {
  if (answer === undefined) return true;
  if (Array.isArray(answer)) return answer.length === 0;
  return answer.trim().length === 0;
}

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function gradeQuestion(question: QuizQuestion, userAnswer: AnswerValue | undefined): boolean {
  if (isAnswerEmpty(userAnswer)) return false;

  if (question.type === 'multiple_select') {
    const expected = question.correctAnswers.map(normalize).sort();
    const given = (Array.isArray(userAnswer) ? userAnswer : [userAnswer!]).map(normalize).sort();
    if (expected.length !== given.length) return false;
    return expected.every((val, idx) => val === given[idx]);
  }

  const givenText = normalize(Array.isArray(userAnswer) ? (userAnswer[0] ?? '') : userAnswer!);

  if (question.type === 'single_choice' || question.type === 'true_false') {
    return question.correctAnswers.some((ans) => normalize(ans) === givenText);
  }

  if (question.type === 'fill_blank') {
    return question.correctAnswers.some((ans) => normalize(ans) === givenText);
  }

  // short_answer: exact match OR contains all keywords from any accepted answer
  return question.correctAnswers.some((ans) => {
    const normAns = normalize(ans);
    if (givenText === normAns) return true;
    const words = normAns.split(' ').filter((w) => w.length > 2);
    return words.length > 0 && words.every((w) => givenText.includes(w));
  });
}

export function gradeQuizAttempt(
  quiz: { id: string; title: string; passingScore: number },
  questions: QuizQuestion[],
  answers: Record<string, AnswerValue>,
  timeSpentSec: number,
  mode: QuizAttempt['mode'],
): QuizAttempt {
  let score = 0;
  let maxScore = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const results: GradedQuestionResult[] = questions.map((q) => {
    const userAnswer = answers[q.id] ?? (q.type === 'multiple_select' ? [] : '');
    const unanswered = isAnswerEmpty(userAnswer);
    const isCorrect = !unanswered && gradeQuestion(q, userAnswer);
    maxScore += q.points;
    if (unanswered) {
      unansweredCount += 1;
    } else if (isCorrect) {
      correctCount += 1;
      score += q.points;
    } else {
      incorrectCount += 1;
    }
    return {
      questionId: q.id,
      prompt: q.prompt,
      topic: q.topic,
      type: q.type,
      userAnswer,
      correctAnswers: q.correctAnswers,
      explanation: q.explanation,
      isCorrect,
      isUnanswered: unanswered,
      pointsEarned: isCorrect ? q.points : 0,
      pointsPossible: q.points,
    };
  });

  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

  return {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    quizId: quiz.id,
    quizTitle: quiz.title,
    mode,
    score,
    maxScore,
    percentage,
    passed: percentage >= quiz.passingScore,
    passingScore: quiz.passingScore,
    correctCount,
    incorrectCount,
    unansweredCount,
    timeSpentSec,
    submittedAt: new Date().toISOString(),
    results,
  };
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}

export function computeTopicStats(attempts: QuizAttempt[]) {
  const map = new Map<string, { topic: string; correct: number; total: number }>();
  for (const att of attempts) {
    for (const r of att.results) {
      const entry = map.get(r.topic) ?? { topic: r.topic, correct: 0, total: 0 };
      entry.total += 1;
      if (r.isCorrect) entry.correct += 1;
      map.set(r.topic, entry);
    }
  }
  return Array.from(map.values())
    .map((e) => ({ ...e, accuracy: e.total > 0 ? Math.round((e.correct / e.total) * 100) : 0 }))
    .sort((a, b) => a.accuracy - b.accuracy);
}
