import mongoose, { Schema, model, type Model, type Types } from 'mongoose';

const { ObjectId } = Schema.Types;

function getModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T> | undefined) ?? model<T>(name, schema);
}

// 1. Users
export interface IUser {
  email: string;
  passwordHash: string;
  name: string;
  avatarUrl?: string;
  role: 'student' | 'admin';
  isVerified: boolean;
  resetTokenHash?: string;
  resetTokenExp?: Date;
  refreshTokenHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    avatarUrl: String,
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    isVerified: { type: Boolean, default: false },
    resetTokenHash: String,
    resetTokenExp: Date,
    refreshTokenHash: String,
  },
  { timestamps: true },
);

// 2. UserSettings
export interface IUserSettings {
  ownerId: Types.ObjectId;
  language: string;
  timezone: string;
  theme: 'light' | 'dark' | 'system';
  pomodoro: {
    focusMin: number;
    shortBreakMin: number;
    longBreakMin: number;
    dailyTargetMin: number;
  };
  appearance: {
    theme: 'light' | 'dark' | 'system';
    accentColor: string;
    fontSize: 'small' | 'medium' | 'large';
    density: 'compact' | 'comfortable';
    language: string;
    timezone: string;
    showDashboardStreak: boolean;
    showDashboardDeadlines: boolean;
    showDashboardQuickStats: boolean;
  };
  notifications: {
    tasks: boolean;
    assignments: boolean;
    studySessions: boolean;
    flashcards: boolean;
    exams: boolean;
    dailyReminder: boolean;
    achievements: boolean;
    weeklySummary: boolean;
    productAnnouncements: boolean;
    inAppEnabled: boolean;
    emailEnabled: boolean;
    pushEnabled: boolean;
    soundEnabled: boolean;
    quietHoursEnabled: boolean;
    quietHoursStart: string;
    quietHoursEnd: string;
    frequency: 'instant' | 'hourly' | 'daily';
    emailReminders: boolean;
    pushReminders: boolean;
    dailyDigest: boolean;
  };
  studyPreferences: {
    dailyGoal: number;
    weeklyGoal: number;
    pomodoroDuration: number;
    shortBreakDuration: number;
    longBreakDuration: number;
    longBreakInterval: number;
    preferredStudyDays: string[];
    weekStartsOn: 'sun' | 'mon';
    dailyResetTime: string;
    defaultCalendarView: 'month' | 'week' | 'day';
    defaultTaskPriority: 'low' | 'medium' | 'high' | 'urgent';
    autoStartBreak: boolean;
  };
  quizPreferences: {
    defaultDifficulty: 'easy' | 'medium' | 'hard';
    shuffleQuestions: boolean;
    shuffleAnswers: boolean;
    explanationTiming: 'after_answer' | 'after_submission';
    timerBehavior: 'none' | 'per_question' | 'total';
    autoBookmarkIncorrect: boolean;
    examPracticeReminders: boolean;
  };
  flashcardPreferences: {
    reviewMode: 'standard' | 'flip_quiz' | 'cram';
    dailyReviewGoal: number;
    spacedRepetitionReminders: boolean;
  };
  accessibility: {
    reduceMotion: boolean;
    highContrast: boolean;
    fontScaling: number;
    keyboardShortcuts: boolean;
  };
}

const userSettingsSchema = new Schema<IUserSettings>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true, unique: true },
    language: { type: String, default: 'en' },
    timezone: { type: String, default: 'UTC' },
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
    pomodoro: {
      focusMin: { type: Number, default: 25 },
      shortBreakMin: { type: Number, default: 5 },
      longBreakMin: { type: Number, default: 15 },
      dailyTargetMin: { type: Number, default: 120 },
    },
    appearance: {
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
      accentColor: { type: String, default: '#3B82F6' },
      fontSize: { type: String, enum: ['small', 'medium', 'large'], default: 'medium' },
      density: { type: String, enum: ['compact', 'comfortable'], default: 'comfortable' },
      language: { type: String, default: 'en' },
      timezone: { type: String, default: 'UTC' },
      showDashboardStreak: { type: Boolean, default: true },
      showDashboardDeadlines: { type: Boolean, default: true },
      showDashboardQuickStats: { type: Boolean, default: true },
    },
    notifications: {
      tasks: { type: Boolean, default: true },
      assignments: { type: Boolean, default: true },
      studySessions: { type: Boolean, default: true },
      flashcards: { type: Boolean, default: true },
      exams: { type: Boolean, default: true },
      dailyReminder: { type: Boolean, default: true },
      achievements: { type: Boolean, default: true },
      weeklySummary: { type: Boolean, default: false },
      productAnnouncements: { type: Boolean, default: false },
      inAppEnabled: { type: Boolean, default: true },
      emailEnabled: { type: Boolean, default: true },
      pushEnabled: { type: Boolean, default: true },
      soundEnabled: { type: Boolean, default: true },
      quietHoursEnabled: { type: Boolean, default: false },
      quietHoursStart: { type: String, default: '22:00' },
      quietHoursEnd: { type: String, default: '07:00' },
      frequency: { type: String, enum: ['instant', 'hourly', 'daily'], default: 'instant' },
      emailReminders: { type: Boolean, default: true },
      pushReminders: { type: Boolean, default: true },
      dailyDigest: { type: Boolean, default: false },
    },
    studyPreferences: {
      dailyGoal: { type: Number, default: 120 },
      weeklyGoal: { type: Number, default: 600 },
      pomodoroDuration: { type: Number, default: 25 },
      shortBreakDuration: { type: Number, default: 5 },
      longBreakDuration: { type: Number, default: 15 },
      longBreakInterval: { type: Number, default: 4 },
      preferredStudyDays: { type: [String], default: ['mon', 'tue', 'wed', 'thu', 'fri'] },
      weekStartsOn: { type: String, enum: ['sun', 'mon'], default: 'mon' },
      dailyResetTime: { type: String, default: '04:00' },
      defaultCalendarView: { type: String, enum: ['month', 'week', 'day'], default: 'month' },
      defaultTaskPriority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
      autoStartBreak: { type: Boolean, default: false },
    },
    quizPreferences: {
      defaultDifficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
      shuffleQuestions: { type: Boolean, default: true },
      shuffleAnswers: { type: Boolean, default: true },
      explanationTiming: { type: String, enum: ['after_answer', 'after_submission'], default: 'after_answer' },
      timerBehavior: { type: String, enum: ['none', 'per_question', 'total'], default: 'total' },
      autoBookmarkIncorrect: { type: Boolean, default: true },
      examPracticeReminders: { type: Boolean, default: true },
    },
    flashcardPreferences: {
      reviewMode: { type: String, enum: ['standard', 'flip_quiz', 'cram'], default: 'standard' },
      dailyReviewGoal: { type: Number, default: 20 },
      spacedRepetitionReminders: { type: Boolean, default: true },
    },
    accessibility: {
      reduceMotion: { type: Boolean, default: false },
      highContrast: { type: Boolean, default: false },
      fontScaling: { type: Number, default: 1 },
      keyboardShortcuts: { type: Boolean, default: true },
    },
  },
  { timestamps: true },
);

// 3. Subjects
export interface ISubject {
  ownerId: Types.ObjectId;
  name: string;
  code?: string;
  color: string;
  icon: string;
  description?: string;
  archived: boolean;
  order: number;
}

const subjectSchema = new Schema<ISubject>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    code: String,
    color: { type: String, default: '#3B82F6' },
    icon: { type: String, default: 'book-open' },
    description: String,
    archived: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
subjectSchema.index({ ownerId: 1, archived: 1, order: 1 });

// 4. Topics
export interface ITopic {
  ownerId: Types.ObjectId;
  subjectId: Types.ObjectId;
  title: string;
  chapter?: string;
  status: 'not_started' | 'in_progress' | 'mastered';
  order: number;
  completedAt?: Date;
}

const topicSchema = new Schema<ITopic>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true },
    subjectId: { type: ObjectId, ref: 'Subject', required: true },
    title: { type: String, required: true, trim: true },
    chapter: String,
    status: { type: String, enum: ['not_started', 'in_progress', 'mastered'], default: 'not_started' },
    order: { type: Number, default: 0 },
    completedAt: Date,
  },
  { timestamps: true },
);
topicSchema.index({ ownerId: 1, subjectId: 1, order: 1 });

// 5. Tasks
export interface ITask {
  ownerId: Types.ObjectId;
  subjectId?: Types.ObjectId;
  topicId?: Types.ObjectId;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in_progress' | 'done';
  dueDate?: Date;
  estimatedMin?: number;
  completedAt?: Date;
}

const taskSchema = new Schema<ITask>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true },
    subjectId: { type: ObjectId, ref: 'Subject' },
    topicId: { type: ObjectId, ref: 'Topic' },
    title: { type: String, required: true, trim: true },
    description: String,
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    status: { type: String, enum: ['todo', 'in_progress', 'done'], default: 'todo' },
    dueDate: Date,
    estimatedMin: Number,
    completedAt: Date,
  },
  { timestamps: true },
);
taskSchema.index({ ownerId: 1, status: 1, dueDate: 1 });
taskSchema.index({ ownerId: 1, subjectId: 1 });

// 6. Notes
export interface INote {
  ownerId: Types.ObjectId;
  subjectId?: Types.ObjectId;
  folder: string;
  title: string;
  content: string;
  tags: string[];
  bookmarked: boolean;
  attachments: Array<{ url: string; name: string; mimeType: string; size: number }>;
}

const noteSchema = new Schema<INote>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true },
    subjectId: { type: ObjectId, ref: 'Subject' },
    folder: { type: String, default: 'General' },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: '' },
    tags: { type: [String], default: [] },
    bookmarked: { type: Boolean, default: false },
    attachments: {
      type: [
        {
          url: { type: String, required: true },
          name: { type: String, required: true },
          mimeType: { type: String, required: true },
          size: { type: Number, required: true },
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
);
noteSchema.index({ ownerId: 1, subjectId: 1 });
noteSchema.index({ title: 'text', tags: 'text' });

// 7. StudySessions
export interface IStudySession {
  ownerId: Types.ObjectId;
  subjectId?: Types.ObjectId;
  taskId?: Types.ObjectId;
  type: 'focus' | 'planned' | 'break';
  title: string;
  scheduledStart?: Date;
  scheduledEnd?: Date;
  actualStart?: Date;
  actualEnd?: Date;
  durationMin: number;
  completed: boolean;
  recurrenceRule?: string;
}

const studySessionSchema = new Schema<IStudySession>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true },
    subjectId: { type: ObjectId, ref: 'Subject' },
    taskId: { type: ObjectId, ref: 'Task' },
    type: { type: String, enum: ['focus', 'planned', 'break'], default: 'focus' },
    title: { type: String, required: true, trim: true },
    scheduledStart: Date,
    scheduledEnd: Date,
    actualStart: Date,
    actualEnd: Date,
    durationMin: { type: Number, required: true },
    completed: { type: Boolean, default: false },
    recurrenceRule: String,
  },
  { timestamps: true },
);
studySessionSchema.index({ ownerId: 1, scheduledStart: 1 });
studySessionSchema.index({ ownerId: 1, completed: 1, createdAt: -1 });

// 8. FlashcardDecks
export interface IFlashcardDeck {
  ownerId: Types.ObjectId;
  subjectId?: Types.ObjectId;
  title: string;
  description?: string;
  cardCount: number;
}

const flashcardDeckSchema = new Schema<IFlashcardDeck>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true },
    subjectId: { type: ObjectId, ref: 'Subject' },
    title: { type: String, required: true, trim: true },
    description: String,
    cardCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
flashcardDeckSchema.index({ ownerId: 1, subjectId: 1 });

// 9. Flashcards
export interface IFlashcard {
  ownerId: Types.ObjectId;
  deckId: Types.ObjectId;
  front: string;
  back: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: Date;
}

const flashcardSchema = new Schema<IFlashcard>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true },
    deckId: { type: ObjectId, ref: 'FlashcardDeck', required: true },
    front: { type: String, required: true },
    back: { type: String, required: true },
    easeFactor: { type: Number, default: 2.5 },
    intervalDays: { type: Number, default: 0 },
    repetitions: { type: Number, default: 0 },
    nextReviewAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true },
);
flashcardSchema.index({ ownerId: 1, deckId: 1 });
flashcardSchema.index({ ownerId: 1, nextReviewAt: 1 });

// 10. FlashcardReviews
export interface IFlashcardReview {
  ownerId: Types.ObjectId;
  deckId: Types.ObjectId;
  cardId: Types.ObjectId;
  rating: 1 | 2 | 3 | 4;
  prevIntervalDays: number;
  newIntervalDays: number;
  reviewedAt: Date;
}

const flashcardReviewSchema = new Schema<IFlashcardReview>({
  ownerId: { type: ObjectId, ref: 'User', required: true },
  deckId: { type: ObjectId, ref: 'FlashcardDeck', required: true },
  cardId: { type: ObjectId, ref: 'Flashcard', required: true },
  rating: { type: Number, enum: [1, 2, 3, 4], required: true },
  prevIntervalDays: { type: Number, required: true },
  newIntervalDays: { type: Number, required: true },
  reviewedAt: { type: Date, default: () => new Date() },
});
flashcardReviewSchema.index({ ownerId: 1, reviewedAt: -1 });

// 11. Quizzes
export interface IQuiz {
  ownerId: Types.ObjectId;
  subjectId?: Types.ObjectId;
  title: string;
  description?: string;
  questionCount: number;
  timeLimitMin?: number;
}

const quizSchema = new Schema<IQuiz>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true },
    subjectId: { type: ObjectId, ref: 'Subject' },
    title: { type: String, required: true, trim: true },
    description: String,
    questionCount: { type: Number, default: 0 },
    timeLimitMin: Number,
  },
  { timestamps: true },
);
quizSchema.index({ ownerId: 1, subjectId: 1 });

// 12. QuizQuestions
export interface IQuizQuestion {
  ownerId: Types.ObjectId;
  quizId: Types.ObjectId;
  type: 'mcq' | 'true_false';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  order: number;
}

const quizQuestionSchema = new Schema<IQuizQuestion>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true },
    quizId: { type: ObjectId, ref: 'Quiz', required: true },
    type: { type: String, enum: ['mcq', 'true_false'], required: true },
    prompt: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true },
    explanation: String,
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
quizQuestionSchema.index({ ownerId: 1, quizId: 1, order: 1 });

// 13. QuizAttempts
export interface IQuizAttempt {
  ownerId: Types.ObjectId;
  quizId: Types.ObjectId;
  answers: number[];
  score: number;
  total: number;
  percentage: number;
  durationSec: number;
  completedAt: Date;
}

const quizAttemptSchema = new Schema<IQuizAttempt>({
  ownerId: { type: ObjectId, ref: 'User', required: true },
  quizId: { type: ObjectId, ref: 'Quiz', required: true },
  answers: { type: [Number], required: true },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  percentage: { type: Number, required: true },
  durationSec: { type: Number, required: true },
  completedAt: { type: Date, default: () => new Date() },
});
quizAttemptSchema.index({ ownerId: 1, quizId: 1, completedAt: -1 });

// 14. CalendarEvents
export interface ICalendarEvent {
  ownerId: Types.ObjectId;
  subjectId?: Types.ObjectId;
  title: string;
  description?: string;
  type: 'exam' | 'assignment' | 'event' | 'study';
  startAt: Date;
  endAt: Date;
  allDay: boolean;
  color: string;
}

const calendarEventSchema = new Schema<ICalendarEvent>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true },
    subjectId: { type: ObjectId, ref: 'Subject' },
    title: { type: String, required: true, trim: true },
    description: String,
    type: { type: String, enum: ['exam', 'assignment', 'event', 'study'], default: 'event' },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    allDay: { type: Boolean, default: false },
    color: { type: String, default: '#3B82F6' },
  },
  { timestamps: true },
);
calendarEventSchema.index({ ownerId: 1, startAt: 1, endAt: 1 });

// 15. Achievements
export interface IAchievement {
  code: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  threshold: number;
}

const achievementSchema = new Schema<IAchievement>({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, required: true },
  category: { type: String, required: true },
  threshold: { type: Number, required: true },
});

// 16. UserAchievements
export interface IUserAchievement {
  ownerId: Types.ObjectId;
  achievementId: Types.ObjectId;
  progress: number;
  unlockedAt?: Date;
}

const userAchievementSchema = new Schema<IUserAchievement>({
  ownerId: { type: ObjectId, ref: 'User', required: true },
  achievementId: { type: ObjectId, ref: 'Achievement', required: true },
  progress: { type: Number, default: 0 },
  unlockedAt: Date,
});
userAchievementSchema.index({ ownerId: 1, achievementId: 1 }, { unique: true });

// 17. Notifications
export interface INotification {
  ownerId: Types.ObjectId;
  type: string;
  title: string;
  body: string;
  read: boolean;
  actionUrl?: string;
}

const notificationSchema = new Schema<INotification>(
  {
    ownerId: { type: ObjectId, ref: 'User', required: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    read: { type: Boolean, default: false },
    actionUrl: String,
  },
  { timestamps: true },
);
notificationSchema.index({ ownerId: 1, read: 1, createdAt: -1 });

export const User = getModel('User', userSchema);
export const UserSettings = getModel('UserSettings', userSettingsSchema);
export const Subject = getModel('Subject', subjectSchema);
export const Topic = getModel('Topic', topicSchema);
export const Task = getModel('Task', taskSchema);
export const Note = getModel('Note', noteSchema);
export const StudySession = getModel('StudySession', studySessionSchema);
export const FlashcardDeck = getModel('FlashcardDeck', flashcardDeckSchema);
export const Flashcard = getModel('Flashcard', flashcardSchema);
export const FlashcardReview = getModel('FlashcardReview', flashcardReviewSchema);
export const Quiz = getModel('Quiz', quizSchema);
export const QuizQuestion = getModel('QuizQuestion', quizQuestionSchema);
export const QuizAttempt = getModel('QuizAttempt', quizAttemptSchema);
export const CalendarEvent = getModel('CalendarEvent', calendarEventSchema);
export const Achievement = getModel('Achievement', achievementSchema);
export const UserAchievement = getModel('UserAchievement', userAchievementSchema);
export const Notification = getModel('Notification', notificationSchema);

// 18. SiteMetrics (global counters, e.g. visitor count)
export interface ISiteMetric {
  key: string;
  count: number;
}

const siteMetricSchema = new Schema<ISiteMetric>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    count: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const SiteMetric = getModel('SiteMetric', siteMetricSchema);

// 19. Feedback
export interface IFeedback {
  category: 'feature' | 'review' | 'bug' | 'contact';
  name?: string;
  email?: string;
  rating?: number;
  message: string;
}

const feedbackSchema = new Schema<IFeedback>(
  {
    category: {
      type: String,
      enum: ['feature', 'review', 'bug', 'contact'],
      default: 'feature',
    },
    name: { type: String, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, maxlength: 160 },
    rating: { type: Number, min: 1, max: 5 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
  },
  { timestamps: true },
);

export const Feedback = getModel('Feedback', feedbackSchema);
