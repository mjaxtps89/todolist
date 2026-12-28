import { z } from 'zod';

export const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, 'Invalid identifier');

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// Auth
export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(255),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16),
  password: z.string().min(8).max(128),
});

// Settings
export const settingsCategorySchema = z.enum([
  'appearance',
  'notifications',
  'studyPreferences',
  'quizPreferences',
  'flashcardPreferences',
  'accessibility',
]);

export const appearanceSettingsSchema = z
  .object({
    theme: z.enum(['light', 'dark', 'system']),
    accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    fontSize: z.enum(['small', 'medium', 'large']),
    density: z.enum(['compact', 'comfortable']),
    language: z.string().trim().min(2).max(16),
    timezone: z.string().trim().min(1).max(64),
    showDashboardStreak: z.boolean(),
    showDashboardDeadlines: z.boolean(),
    showDashboardQuickStats: z.boolean(),
  })
  .partial();

export const notificationSettingsSchema = z
  .object({
    tasks: z.boolean(),
    assignments: z.boolean(),
    studySessions: z.boolean(),
    flashcards: z.boolean(),
    exams: z.boolean(),
    dailyReminder: z.boolean(),
    achievements: z.boolean(),
    weeklySummary: z.boolean(),
    productAnnouncements: z.boolean(),
    inAppEnabled: z.boolean(),
    emailEnabled: z.boolean(),
    pushEnabled: z.boolean(),
    soundEnabled: z.boolean(),
    quietHoursEnabled: z.boolean(),
    quietHoursStart: z.string().regex(/^\d{2}:\d{2}$/),
    quietHoursEnd: z.string().regex(/^\d{2}:\d{2}$/),
    frequency: z.enum(['instant', 'hourly', 'daily']),
    // Legacy aliases
    emailReminders: z.boolean(),
    pushReminders: z.boolean(),
    dailyDigest: z.boolean(),
  })
  .partial();

export const studyPreferencesSchema = z
  .object({
    dailyGoal: z.number().int().min(15).max(720),
    weeklyGoal: z.number().int().min(60).max(5040),
    pomodoroDuration: z.number().int().min(5).max(120),
    shortBreakDuration: z.number().int().min(1).max(30),
    longBreakDuration: z.number().int().min(5).max(60),
    longBreakInterval: z.number().int().min(2).max(10),
    preferredStudyDays: z.array(z.enum(['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'])).max(7),
    weekStartsOn: z.enum(['sun', 'mon']),
    dailyResetTime: z.string().regex(/^\d{2}:\d{2}$/),
    defaultCalendarView: z.enum(['month', 'week', 'day']),
    defaultTaskPriority: z.enum(['low', 'medium', 'high', 'urgent']),
    autoStartBreak: z.boolean(),
  })
  .partial();

export const quizPreferencesSchema = z
  .object({
    defaultDifficulty: z.enum(['easy', 'medium', 'hard']),
    shuffleQuestions: z.boolean(),
    shuffleAnswers: z.boolean(),
    explanationTiming: z.enum(['after_answer', 'after_submission']),
    timerBehavior: z.enum(['none', 'per_question', 'total']),
    autoBookmarkIncorrect: z.boolean(),
    examPracticeReminders: z.boolean(),
  })
  .partial();

export const flashcardPreferencesSchema = z
  .object({
    reviewMode: z.enum(['standard', 'flip_quiz', 'cram']),
    dailyReviewGoal: z.number().int().min(5).max(500),
    spacedRepetitionReminders: z.boolean(),
  })
  .partial();

export const accessibilitySettingsSchema = z
  .object({
    reduceMotion: z.boolean(),
    highContrast: z.boolean(),
    fontScaling: z.number().min(0.85).max(1.35),
    keyboardShortcuts: z.boolean(),
  })
  .partial();

export const updateSettingsSchema = z
  .object({
    language: z.string().trim().min(2).max(16).optional(),
    timezone: z.string().trim().min(1).max(64).optional(),
    theme: z.enum(['light', 'dark', 'system']).optional(),
    pomodoro: z
      .object({
        focusMin: z.number().int().min(5).max(120),
        shortBreakMin: z.number().int().min(1).max(30),
        longBreakMin: z.number().int().min(5).max(60),
        dailyTargetMin: z.number().int().min(15).max(720),
      })
      .partial()
      .optional(),
    appearance: appearanceSettingsSchema.optional(),
    notifications: notificationSettingsSchema.optional(),
    studyPreferences: studyPreferencesSchema.optional(),
    quizPreferences: quizPreferencesSchema.optional(),
    flashcardPreferences: flashcardPreferencesSchema.optional(),
    accessibility: accessibilitySettingsSchema.optional(),
  })
  .strict();

// Subjects
export const createSubjectSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    code: z.string().trim().max(20).optional(),
    color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default('#3B82F6'),
    icon: z.string().trim().min(1).max(32).default('book-open'),
    description: z.string().trim().max(500).optional(),
  })
  .strict();

export const updateSubjectSchema = createSubjectSchema
  .extend({
    archived: z.boolean().optional(),
    order: z.number().int().min(0).optional(),
  })
  .partial()
  .strict();

// Topics
export const createTopicSchema = z
  .object({
    subjectId: objectIdSchema,
    title: z.string().trim().min(1).max(120),
    chapter: z.string().trim().max(80).optional(),
    status: z.enum(['not_started', 'in_progress', 'mastered']).default('not_started'),
    order: z.number().int().min(0).default(0),
  })
  .strict();

export const updateTopicSchema = createTopicSchema.omit({ subjectId: true }).partial().strict();

// Tasks
export const createTaskSchema = z
  .object({
    subjectId: objectIdSchema.optional(),
    topicId: objectIdSchema.optional(),
    title: z.string().trim().min(1).max(160),
    description: z.string().trim().max(2000).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
    status: z.enum(['todo', 'in_progress', 'done']).default('todo'),
    dueDate: z.string().datetime().optional(),
    estimatedMin: z.number().int().min(1).max(1440).optional(),
  })
  .strict();

export const updateTaskSchema = createTaskSchema.partial().strict();

// Notes
export const createNoteSchema = z
  .object({
    subjectId: objectIdSchema.optional(),
    folder: z.string().trim().min(1).max(60).default('General'),
    title: z.string().trim().min(1).max(160),
    content: z.string().max(100000).default(''),
    tags: z.array(z.string().trim().min(1).max(32)).max(20).default([]),
    bookmarked: z.boolean().default(false),
  })
  .strict();

export const updateNoteSchema = createNoteSchema.partial().strict();

// Study Sessions
export const createStudySessionSchema = z
  .object({
    subjectId: objectIdSchema.optional(),
    taskId: objectIdSchema.optional(),
    type: z.enum(['focus', 'planned', 'break']).default('focus'),
    title: z.string().trim().min(1).max(120),
    scheduledStart: z.string().datetime().optional(),
    scheduledEnd: z.string().datetime().optional(),
    actualStart: z.string().datetime().optional(),
    actualEnd: z.string().datetime().optional(),
    durationMin: z.number().int().min(1).max(480),
    completed: z.boolean().default(false),
    recurrenceRule: z.string().trim().max(120).optional(),
  })
  .strict();

export const updateStudySessionSchema = createStudySessionSchema.partial().strict();

// Flashcards
export const createDeckSchema = z
  .object({
    subjectId: objectIdSchema.optional(),
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().max(500).optional(),
  })
  .strict();

export const updateDeckSchema = createDeckSchema.partial().strict();

export const createFlashcardSchema = z
  .object({
    deckId: objectIdSchema,
    front: z.string().trim().min(1).max(1000),
    back: z.string().trim().min(1).max(2000),
  })
  .strict();

export const updateFlashcardSchema = createFlashcardSchema.omit({ deckId: true }).partial().strict();

export const reviewFlashcardSchema = z
  .object({
    rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  })
  .strict();

// Quizzes
export const createQuizSchema = z
  .object({
    subjectId: objectIdSchema.optional(),
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().max(500).optional(),
    timeLimitMin: z.number().int().min(1).max(180).optional(),
  })
  .strict();

export const createQuizQuestionSchema = z
  .object({
    type: z.enum(['mcq', 'true_false']),
    prompt: z.string().trim().min(1).max(1000),
    options: z.array(z.string().trim().min(1).max(300)).min(2).max(6),
    correctIndex: z.number().int().min(0).max(5),
    explanation: z.string().trim().max(1000).optional(),
    order: z.number().int().min(0).default(0),
  })
  .strict();

export const submitQuizAttemptSchema = z
  .object({
    answers: z.array(z.number().int().min(-1).max(5)),
    durationSec: z.number().int().min(0).max(86400),
  })
  .strict();

// Calendar Events
export const createCalendarEventSchema = z
  .object({
    subjectId: objectIdSchema.optional(),
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().max(1000).optional(),
    type: z.enum(['exam', 'assignment', 'event', 'study']).default('event'),
    startAt: z.string().datetime(),
    endAt: z.string().datetime(),
    allDay: z.boolean().default(false),
    color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default('#3B82F6'),
  })
  .strict();

export const updateCalendarEventSchema = createCalendarEventSchema.partial().strict();
