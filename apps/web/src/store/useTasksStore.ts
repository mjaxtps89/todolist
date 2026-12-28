import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type RichTaskStatus = 'todo' | 'in_progress' | 'under_review' | 'done' | 'on_hold';
export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly';

export type TaskCategory =
  | 'study'
  | 'assignments'
  | 'exams'
  | 'reading'
  | 'revision'
  | 'projects'
  | 'language'
  | 'research'
  | 'group_work'
  | 'personal_goals'
  | 'health'
  | 'personal'
  | 'career';

export const TASK_CATEGORIES: Array<{ id: TaskCategory; label: string; emoji: string }> = [
  { id: 'study', label: 'Study', emoji: '📚' },
  { id: 'assignments', label: 'Assignments', emoji: '📝' },
  { id: 'exams', label: 'Exams', emoji: '🎓' },
  { id: 'reading', label: 'Reading', emoji: '📖' },
  { id: 'revision', label: 'Revision', emoji: '🧠' },
  { id: 'projects', label: 'Projects', emoji: '💻' },
  { id: 'language', label: 'Language Learning', emoji: '🌍' },
  { id: 'research', label: 'Research', emoji: '🔬' },
  { id: 'group_work', label: 'Group Work', emoji: '👥' },
  { id: 'personal_goals', label: 'Personal Goals', emoji: '🏆' },
  { id: 'health', label: 'Health & Fitness', emoji: '🏃' },
  { id: 'personal', label: 'Personal', emoji: '🏠' },
  { id: 'career', label: 'Career', emoji: '💼' },
];

export const TASK_STATUSES: Array<{ id: RichTaskStatus; label: string }> = [
  { id: 'todo', label: 'To Do' },
  { id: 'done', label: 'Completed' },
];

export interface SubtaskItem {
  id: string;
  title: string;
  done: boolean;
}

export interface RichTask {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: RichTaskStatus;
  dueDate?: string; // YYYY-MM-DD
  estimatedMin?: number;
  recurrence: RecurrenceType;
  tags: string[];
  color?: string;
  subtasks: SubtaskItem[];
  archived: boolean;
  createdAt: string;
  completedAt?: string;
}

const uid = () => Math.random().toString(36).slice(2, 10);
const nowIso = () => new Date().toISOString();

interface TasksState {
  tasks: RichTask[];
  addTask: (input: Omit<RichTask, 'id' | 'createdAt' | 'archived' | 'completedAt'>) => void;
  updateTask: (id: string, patch: Partial<RichTask>) => void;
  setStatus: (id: string, status: RichTaskStatus) => void;
  deleteTask: (id: string) => void;
  duplicateTask: (id: string) => void;
  toggleArchive: (id: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
}

export const useTasksStore = create<TasksState>()(
  persist(
    (set) => ({
      tasks: [],

      addTask: (input) =>
        set((s) => ({
          tasks: [
            {
              ...input,
              id: `rt-${uid()}`,
              archived: false,
              createdAt: nowIso(),
              completedAt: input.status === 'done' ? nowIso() : undefined,
            },
            ...s.tasks,
          ],
        })),

      updateTask: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),

      setStatus: (id, status) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status,
                  completedAt: status === 'done' ? nowIso() : undefined,
                }
              : t,
          ),
        })),

      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      duplicateTask: (id) =>
        set((s) => {
          const orig = s.tasks.find((t) => t.id === id);
          if (!orig) return s;
          const copy: RichTask = {
            ...orig,
            id: `rt-${uid()}`,
            title: `${orig.title} (Copy)`,
            status: 'todo',
            completedAt: undefined,
            createdAt: nowIso(),
            subtasks: orig.subtasks.map((st) => ({ ...st, id: `st-${uid()}`, done: false })),
          };
          return { tasks: [copy, ...s.tasks] };
        }),

      toggleArchive: (id) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, archived: !t.archived } : t)),
        })),

      addSubtask: (taskId, title) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: [...t.subtasks, { id: `st-${uid()}`, title, done: false }],
                }
              : t,
          ),
        })),

      toggleSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, done: !st.done } : st,
                  ),
                }
              : t,
          ),
        })),

      deleteSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? { ...t, subtasks: t.subtasks.filter((st) => st.id !== subtaskId) }
              : t,
          ),
        })),
    }),
    { name: 'studyos-tasks-v2' },
  ),
);
