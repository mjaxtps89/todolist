import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  DEFAULT_POMODORO,
  type CalendarEventDTO,
  type FlashcardDTO,
  type FlashcardDeckDTO,
  type NoteDTO,
  type StudySessionDTO,
  type SubjectDTO,
  type TaskDTO,
  type TaskPriority,
  type TaskStatus,
  type ThemeMode,
} from '@studyos/shared';
import { playTickSound } from '../lib/sound';

export type NavSection =
  | 'dashboard'
  | 'tasks'
  | 'notes'
  | 'draw'
  | 'pomodoro'
  | 'session-planner'
  | 'stopwatch'
  | 'timer'
  | 'calendar'
  | 'flashcards'
  | 'exams'
  | 'analytics'
  | 'achievements'
  | 'guide'
  | 'feedback'
  | 'settings';

const nowIso = () => new Date().toISOString();
const uid = () => Math.random().toString(36).slice(2, 10);

interface StudyState {
  activeSection: NavSection;
  focusedCalendarDate: string | null;
  setFocusedCalendarDate: (date: string | null) => void;
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  showDashboardStreak: boolean;
  showDashboardDeadlines: boolean;
  showDashboardQuickStats: boolean;
  pomodoro: typeof DEFAULT_POMODORO;
  subjects: SubjectDTO[];
  tasks: TaskDTO[];
  notes: NoteDTO[];
  sessions: StudySessionDTO[];
  decks: FlashcardDeckDTO[];
  flashcards: FlashcardDTO[];
  events: CalendarEventDTO[];

  setSection: (section: NavSection) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setDashboardWidget: (key: 'showDashboardStreak' | 'showDashboardDeadlines' | 'showDashboardQuickStats', value: boolean) => void;
  updatePomodoro: (patch: Partial<typeof DEFAULT_POMODORO>) => void;
  addSubject: (name: string, code: string, color: string) => void;
  deleteSubject: (id: string) => void;
  addTask: (title: string, priority: TaskPriority, subjectId?: string, dueDate?: string) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  updateTaskPriority: (id: string, priority: TaskPriority) => void;
  deleteTask: (id: string) => void;
  addNote: (title: string, content: string, folder?: string, subjectId?: string) => void;
  updateNote: (id: string, title: string, content: string) => void;
  deleteNote: (id: string) => void;
  toggleNoteBookmark: (id: string) => void;
  addStudySession: (title: string, durationMin: number, subjectId?: string) => void;
  addFlashcard: (deckId: string, front: string, back: string) => void;
  addEvent: (title: string, type: CalendarEventDTO['type'], startAt: string) => void;
  deleteEvent: (id: string) => void;
}

const seedSubjects: SubjectDTO[] = [];
const seedTasks: TaskDTO[] = [];
const seedNotes: NoteDTO[] = [];
const seedDecks: FlashcardDeckDTO[] = [];
const seedCards: FlashcardDTO[] = [];
const seedSessions: StudySessionDTO[] = [];
const seedEvents: CalendarEventDTO[] = [];

export const useStudyStore = create<StudyState>()(
  persist(
    (set) => ({
  activeSection: 'dashboard',
  focusedCalendarDate: null,
  setFocusedCalendarDate: (focusedCalendarDate) => set({ focusedCalendarDate }),
  theme: 'light',
  sidebarCollapsed: false,
  showDashboardStreak: true,
  showDashboardDeadlines: true,
  showDashboardQuickStats: true,
  pomodoro: DEFAULT_POMODORO,
  subjects: seedSubjects,
  tasks: seedTasks,
  notes: seedNotes,
  sessions: seedSessions,
  decks: seedDecks,
  flashcards: seedCards,
  events: seedEvents,

  setSection: (activeSection) => set({ activeSection }),
  toggleTheme: () =>
    set((s) => {
      const next: ThemeMode = s.theme === 'light' ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next === 'dark');
      return { theme: next };
    }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setDashboardWidget: (key, value) => set({ [key]: value }),
  updatePomodoro: (patch) => set((s) => ({ pomodoro: { ...s.pomodoro, ...patch } })),
  addSubject: (name, code, color) =>
    set((s) => ({
      subjects: [
        ...s.subjects,
        { id: `sub-${uid()}`, name, code, color, icon: 'book-open', archived: false, order: s.subjects.length, createdAt: nowIso(), updatedAt: nowIso() },
      ],
    })),
  deleteSubject: (id) => set((s) => ({ subjects: s.subjects.filter((sub) => sub.id !== id) })),
  addTask: (title, priority, subjectId, dueDate) =>
    set((s) => ({
      tasks: [
        { id: `t-${uid()}`, title, priority, status: 'todo', subjectId, dueDate, createdAt: nowIso(), updatedAt: nowIso() },
        ...s.tasks,
      ],
    })),
  updateTaskStatus: (id, status) => {
    if (status === 'done') {
      playTickSound();
    }
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, status, completedAt: status === 'done' ? nowIso() : undefined, updatedAt: nowIso() } : t,
      ),
    }));
  },
  updateTaskPriority: (id, priority) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, priority, updatedAt: nowIso() } : t)),
    })),
  deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
  addNote: (title, content, folder = 'General', subjectId) =>
    set((s) => ({
      notes: [
        { id: `n-${uid()}`, title, content, folder, subjectId, tags: [], bookmarked: false, attachments: [], createdAt: nowIso(), updatedAt: nowIso() },
        ...s.notes,
      ],
    })),
  updateNote: (id, title, content) =>
    set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, title, content, updatedAt: nowIso() } : n)) })),
  deleteNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),
  toggleNoteBookmark: (id) =>
    set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, bookmarked: !n.bookmarked } : n)) })),
  addStudySession: (title, durationMin, subjectId) =>
    set((s) => ({
      sessions: [
        { id: `s-${uid()}`, title, durationMin, subjectId, type: 'focus', completed: true, createdAt: nowIso(), updatedAt: nowIso() },
        ...s.sessions,
      ],
    })),
  addFlashcard: (deckId, front, back) =>
    set((s) => ({
      flashcards: [
        ...s.flashcards,
        { id: `c-${uid()}`, deckId, front, back, easeFactor: 2.5, intervalDays: 0, repetitions: 0, nextReviewAt: nowIso(), createdAt: nowIso(), updatedAt: nowIso() },
      ],
      decks: s.decks.map((d) => (d.id === deckId ? { ...d, cardCount: d.cardCount + 1 } : d)),
    })),
  addEvent: (title, type, startAt) =>
    set((s) => ({
      events: [
        ...s.events,
        { id: `e-${uid()}`, title, type, startAt, endAt: startAt, allDay: false, color: type === 'exam' ? '#EF4444' : '#3B82F6', createdAt: nowIso(), updatedAt: nowIso() },
      ],
    })),
  deleteEvent: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),
    }),
    {
      name: 'studyos-storage',
      onRehydrateStorage: () => (state) => {
        if (state?.theme === 'dark') {
          document.documentElement.classList.add('dark');
        }
      },
    },
  ),
);
