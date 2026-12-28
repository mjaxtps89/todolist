export type ThemeMode = 'light' | 'dark' | 'system';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type TopicStatus = 'not_started' | 'in_progress' | 'mastered';

export type StudySessionType = 'focus' | 'planned' | 'break';

export type CalendarEventType = 'exam' | 'assignment' | 'event' | 'study';

export type QuizQuestionType = 'mcq' | 'true_false';

export type FlashcardRating = 1 | 2 | 3 | 4; // 1: Again, 2: Hard, 3: Good, 4: Easy

export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  error: ApiErrorBody;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface UserDTO {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: 'student' | 'admin';
  isVerified: boolean;
  createdAt: string;
}

export interface PomodoroSettings {
  focusMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  dailyTargetMin: number;
}

export interface NotificationSettings {
  emailReminders: boolean;
  pushReminders: boolean;
  dailyDigest: boolean;
}

export interface UserSettingsDTO {
  ownerId: string;
  language: string;
  timezone: string;
  theme: ThemeMode;
  pomodoro: PomodoroSettings;
  notifications: NotificationSettings;
}

export interface SubjectDTO {
  id: string;
  name: string;
  code?: string;
  color: string;
  icon: string;
  description?: string;
  archived: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface TopicDTO {
  id: string;
  subjectId: string;
  title: string;
  chapter?: string;
  status: TopicStatus;
  order: number;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskDTO {
  id: string;
  subjectId?: string;
  topicId?: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  estimatedMin?: number;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoteAttachment {
  url: string;
  name: string;
  mimeType: string;
  size: number;
}

export interface NoteDTO {
  id: string;
  subjectId?: string;
  folder: string;
  title: string;
  content: string;
  tags: string[];
  bookmarked: boolean;
  attachments: NoteAttachment[];
  createdAt: string;
  updatedAt: string;
}

export interface StudySessionDTO {
  id: string;
  subjectId?: string;
  taskId?: string;
  type: StudySessionType;
  title: string;
  scheduledStart?: string;
  scheduledEnd?: string;
  actualStart?: string;
  actualEnd?: string;
  durationMin: number;
  completed: boolean;
  recurrenceRule?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FlashcardDeckDTO {
  id: string;
  subjectId?: string;
  title: string;
  description?: string;
  cardCount: number;
  dueCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface FlashcardDTO {
  id: string;
  deckId: string;
  front: string;
  back: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuizDTO {
  id: string;
  subjectId?: string;
  title: string;
  description?: string;
  questionCount: number;
  timeLimitMin?: number;
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestionDTO {
  id: string;
  quizId: string;
  type: QuizQuestionType;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  order: number;
}

export interface QuizAttemptDTO {
  id: string;
  quizId: string;
  answers: number[];
  score: number;
  total: number;
  percentage: number;
  durationSec: number;
  completedAt: string;
}

export interface CalendarEventDTO {
  id: string;
  subjectId?: string;
  title: string;
  description?: string;
  type: CalendarEventType;
  startAt: string;
  endAt: string;
  allDay: boolean;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface AchievementDTO {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  threshold: number;
  progress: number;
  unlockedAt?: string;
}

export interface NotificationDTO {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface DashboardSummaryDTO {
  todayStudyMinutes: number;
  dailyTargetMinutes: number;
  streakDays: number;
  tasksCompletedToday: number;
  pendingTasksCount: number;
  dueFlashcardsCount: number;
  upcomingTasks: TaskDTO[];
  upcomingEvents: CalendarEventDTO[];
  recentSessions: StudySessionDTO[];
}

export interface AnalyticsSummaryDTO {
  range: '7d' | '30d' | '90d';
  totalStudyMinutes: number;
  completedTasks: number;
  averageQuizScore: number;
  dailyStudy: Array<{ date: string; minutes: number }>;
  subjectBreakdown: Array<{ subjectId: string; name: string; color: string; minutes: number }>;
}

export const SUBJECT_COLORS = [
  '#3B82F6', // Soft Blue
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EF4444', // Coral Red
  '#8B5CF6', // Violet
  '#06B6D4', // Cyan
  '#EC4899', // Pink
  '#64748B', // Slate
] as const;

export const DEFAULT_POMODORO: PomodoroSettings = {
  focusMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  dailyTargetMin: 120,
};
