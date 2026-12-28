import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Quiz, QuizAttempt, QuizQuestion } from '../lib/quizScoring';

export interface QuestionReviewItem {
  questionId: string;
  intervalDays: number;
  repetitions: number;
  easeFactor: number;
  nextReviewAt: string;
  lastCorrect: boolean;
}

const nowIso = () => new Date().toISOString();
const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

const seedQuizzes: Quiz[] = [
  {
    id: 'qz-algo-1',
    title: 'Algorithms & Graph Fundamentals',
    description: 'Core time complexity, graph traversal, and data structure checks.',
    subject: 'Algorithms',
    topic: 'Graphs',
    difficulty: 'medium',
    timeLimitMin: 10,
    passingScore: 70,
    shuffleQuestions: false,
    shuffleAnswers: false,
    status: 'published',
    createdAt: nowIso(),
    updatedAt: nowIso(),
    questions: [
      {
        id: 'qq-1',
        type: 'single_choice',
        prompt: 'What is the time complexity of Breadth-First Search (BFS) on a graph with V vertices and E edges?',
        options: ['O(V)', 'O(V + E)', 'O(V × E)', 'O(E log V)'],
        correctAnswers: ['O(V + E)'],
        explanation: 'BFS visits each vertex and explores each edge at most once, resulting in O(V + E).',
        subject: 'Algorithms',
        topic: 'Graphs',
        difficulty: 'easy',
        points: 1,
      },
      {
        id: 'qq-2',
        type: 'multiple_select',
        prompt: 'Which of the following data structures use LIFO or FIFO ordering?',
        options: ['Stack (LIFO)', 'Queue (FIFO)', 'Hash Table', 'Binary Tree'],
        correctAnswers: ['Stack (LIFO)', 'Queue (FIFO)'],
        explanation: 'Stacks follow Last-In First-Out (LIFO) and queues follow First-In First-Out (FIFO).',
        subject: 'Algorithms',
        topic: 'Data Structures',
        difficulty: 'easy',
        points: 2,
      },
      {
        id: 'qq-3',
        type: 'true_false',
        prompt: 'Binary search works on unsorted arrays without modification.',
        options: ['True', 'False'],
        correctAnswers: ['False'],
        explanation: 'Binary search requires the input array to be sorted so it can discard half the search space each step.',
        subject: 'Algorithms',
        topic: 'Searching',
        difficulty: 'easy',
        points: 1,
      },
      {
        id: 'qq-4',
        type: 'fill_blank',
        prompt: 'The worst-case time complexity of quicksort is O(___).',
        options: [],
        correctAnswers: ['n^2', 'n2'],
        explanation: 'When the pivot consistently produces unbalanced partitions, quicksort degrades to O(n^2).',
        subject: 'Algorithms',
        topic: 'Sorting',
        difficulty: 'medium',
        points: 1,
      },
      {
        id: 'qq-5',
        type: 'short_answer',
        prompt: 'Briefly explain why Dijkstra’s algorithm fails with negative edge weights.',
        options: [],
        correctAnswers: ['already visited shortest path'],
        explanation: 'Dijkstra assumes once a vertex is finalized its shortest path cannot be improved, which negative edges can violate.',
        subject: 'Algorithms',
        topic: 'Graphs',
        difficulty: 'hard',
        points: 2,
      },
    ],
  },
];

interface QuizState {
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  bookmarkedIds: string[];
  reviews: Record<string, QuestionReviewItem>;

  saveQuiz: (quiz: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Quiz;
  deleteQuiz: (id: string) => void;
  duplicateQuiz: (id: string) => void;
  recordAttempt: (attempt: QuizAttempt) => void;
  toggleBookmark: (questionId: string) => void;
  markReview: (questionId: string, correct: boolean) => void;
  getAllQuestions: () => QuizQuestion[];
}

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      quizzes: seedQuizzes,
      attempts: [],
      bookmarkedIds: [],
      reviews: {},

      saveQuiz: (input) => {
        const existing = input.id ? get().quizzes.find((q) => q.id === input.id) : undefined;
        const saved: Quiz = {
          ...input,
          id: input.id || uid('qz'),
          createdAt: existing?.createdAt ?? nowIso(),
          updatedAt: nowIso(),
        };
        set((s) => ({
          quizzes: existing
            ? s.quizzes.map((q) => (q.id === saved.id ? saved : q))
            : [saved, ...s.quizzes],
        }));
        return saved;
      },

      deleteQuiz: (id) => set((s) => ({ quizzes: s.quizzes.filter((q) => q.id !== id) })),

      duplicateQuiz: (id) => {
        const found = get().quizzes.find((q) => q.id === id);
        if (!found) return;
        const copy: Quiz = {
          ...found,
          id: uid('qz'),
          title: `${found.title} (Copy)`,
          status: 'draft',
          questions: found.questions.map((q) => ({ ...q, id: uid('qq') })),
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        set((s) => ({ quizzes: [copy, ...s.quizzes] }));
      },

      recordAttempt: (attempt) => {
        set((s) => ({ attempts: [attempt, ...s.attempts] }));
        for (const r of attempt.results) {
          get().markReview(r.questionId, r.isCorrect);
        }
      },

      toggleBookmark: (questionId) =>
        set((s) => ({
          bookmarkedIds: s.bookmarkedIds.includes(questionId)
            ? s.bookmarkedIds.filter((id) => id !== questionId)
            : [...s.bookmarkedIds, questionId],
        })),

      markReview: (questionId, correct) => {
        set((s) => {
          const prev = s.reviews[questionId];
          let intervalDays = 1;
          let repetitions = 0;
          let easeFactor = prev?.easeFactor ?? 2.5;

          if (correct) {
            repetitions = (prev?.repetitions ?? 0) + 1;
            if (repetitions === 1) intervalDays = 1;
            else if (repetitions === 2) intervalDays = 3;
            else intervalDays = Math.round((prev?.intervalDays ?? 3) * easeFactor);
            easeFactor = Math.min(3.0, easeFactor + 0.1);
          } else {
            repetitions = 0;
            intervalDays = 0; // Due again immediately for mistake revision
            easeFactor = Math.max(1.3, easeFactor - 0.2);
          }

          const nextDate = new Date();
          nextDate.setDate(nextDate.getDate() + intervalDays);

          return {
            reviews: {
              ...s.reviews,
              [questionId]: {
                questionId,
                intervalDays,
                repetitions,
                easeFactor,
                nextReviewAt: nextDate.toISOString(),
                lastCorrect: correct,
              },
            },
          };
        });
      },

      getAllQuestions: () => get().quizzes.flatMap((q) => q.questions),
    }),
    {
      name: 'studyos-quiz-center',
    },
  ),
);
