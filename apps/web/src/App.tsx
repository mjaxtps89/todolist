import { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Bookmark,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Circle,
  Clock,
  Compass,
  Download,
  FileText,
  Flame,
  HelpCircle,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  Moon,
  PenTool,
  Plus,
  Settings,
  MessageSquarePlus,
  Sparkles,
  Sun,
  Timer,
  Trash2,
  Edit3,
  X,
} from 'lucide-react';
import { SUBJECT_COLORS, type TaskPriority } from '@studyos/shared';
import { useStudyStore, type NavSection } from './store/useStudyStore';
import { useLanguageStore, useT } from './lib/i18n';
import { usePomodoroStore } from './store/usePomodoroStore';
import { useTimerStore } from './store/useTimerStore';
import { useSessionPlannerStore } from './store/useSessionPlannerStore';
import { useTasksStore } from './store/useTasksStore';
import { playTimerAlarm, sendTimerNotification } from './lib/sound';
import { PomodoroView } from './components/PomodoroView';
import { AnalyticsView } from './components/AnalyticsView';
import { DrawCanvas } from './components/DrawCanvas';
import { AchievementsView } from './components/AchievementsView';
import { SettingsCenter } from './components/SettingsCenter';
import { CalendarView } from './components/CalendarView';
import { ExamCountdown } from './components/ExamCountdown';
import { FlashcardsView } from './components/FlashcardsView';
import { DashboardView } from './components/DashboardView';
import { UserGuideView } from './components/UserGuideView';
import { FeedbackView } from './components/FeedbackView';
import { VisitorBadge } from './components/VisitorBadge';
import { TasksView } from './components/TasksView';
import { StopwatchView, CountdownTimerView } from './components/TimeToolsView';
import { InstallAppButton } from './components/InstallAppButton';
import { exportToExcel } from './lib/exportExcel';
import { SessionPlannerView } from './components/SessionPlannerView';

const navItems: Array<{ id: NavSection; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'draw', label: 'Draw Canvas', icon: PenTool },
  { id: 'pomodoro', label: 'Pomodoro', icon: Timer },
  { id: 'session-planner', label: 'Session Planner Timer', icon: Timer },
  { id: 'stopwatch', label: 'Stopwatch', icon: Clock },
  { id: 'timer', label: 'Timer', icon: Flame },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'exams', label: 'Exam Counter', icon: Clock },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'guide', label: 'User Guide', icon: Compass },
  { id: 'feedback', label: 'Feedback', icon: MessageSquarePlus },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const store = useStudyStore();
  const { activeSection, setSection, theme, toggleTheme } = store;
  const { language, toggleLanguage } = useLanguageStore();
  const t = useT();

  // Global Countdown Timer state (persists across all tabs)
  const countdownTimer = useTimerStore();
  const sessionPlannerTimer = useSessionPlannerStore();

  useEffect(() => {
    if (!countdownTimer.running) return;
    const id = window.setInterval(() => {
      const finished = useTimerStore.getState().tick();
      if (finished) {
        const state = usePomodoroStore.getState();
        if (state.soundEnabled) {
          playTimerAlarm(state.soundStyle, state.volume);
        }
        if (state.desktopNotify) {
          sendTimerNotification('Timer finished!', 'Your countdown timer is up.');
        }
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [countdownTimer.running]);

  useEffect(() => {
    if (!sessionPlannerTimer.running || activeSection === 'session-planner') return;
    const id = window.setInterval(() => {
      const finished = useSessionPlannerStore.getState().secondsLeft === 1;
      useSessionPlannerStore.getState().tick();
      if (finished) {
        const state = usePomodoroStore.getState();
        if (state.soundEnabled) playTimerAlarm(state.soundStyle, state.volume);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionPlannerTimer.running, activeSection]);

  const timerFloatingMins = String(Math.floor(countdownTimer.secondsLeft / 60)).padStart(2, '0');
  const timerFloatingSecs = String(countdownTimer.secondsLeft % 60).padStart(2, '0');
  const plannerFloatingMins = String(Math.floor(sessionPlannerTimer.secondsLeft / 60)).padStart(2, '0');
  const plannerFloatingSecs = String(sessionPlannerTimer.secondsLeft % 60).padStart(2, '0');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global Pomodoro timer state (persists across all tabs)
  const pomodoroTimer = usePomodoroStore();

  useEffect(() => {
    if (!pomodoroTimer.running) return;
    const id = window.setInterval(() => {
      const finished = usePomodoroStore.getState().tick();
      if (finished) {
        const state = usePomodoroStore.getState();
        const studyState = useStudyStore.getState();
        if (state.soundEnabled) {
          playTimerAlarm(state.soundStyle, state.volume);
        }
        if (state.mode === 'focus') {
          studyState.addStudySession(state.label || 'Focus Session', studyState.pomodoro.focusMin);
          if (state.desktopNotify) {
            sendTimerNotification(
              'Focus session complete!',
              `Great work on "${state.label || 'Focus Session'}". Time for a break.`,
            );
          }
        } else if (state.desktopNotify) {
          sendTimerNotification('Break finished!', 'Ready to start your next focus session?');
        }
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [pomodoroTimer.running]);

  const floatingMins = String(Math.floor(pomodoroTimer.secondsLeft / 60)).padStart(2, '0');
  const floatingSecs = String(pomodoroTimer.secondsLeft % 60).padStart(2, '0');

  // Quick form states
  const [newTask, setNewTask] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('medium');
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteBody, setNewNoteBody] = useState('');
  const [newNoteTaskId, setNewNoteTaskId] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const richTasks = useTasksStore((s) => s.tasks);
  const [noteTaskLinks, setNoteTaskLinks] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem('studyos-note-task-links');
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);

  const quizQuestions = [
    {
      q: 'What is the time complexity of Breadth-First Search (BFS) on a graph with V vertices and E edges?',
      options: ['O(V)', 'O(V + E)', 'O(V × E)', 'O(E log V)'],
      answer: 1,
      explain: 'BFS visits every vertex and explores every edge at most once, giving O(V + E).',
    },
    {
      q: 'Which data structure operates on a Last-In, First-Out (LIFO) principle?',
      options: ['Queue', 'Heap', 'Stack', 'Linked List'],
      answer: 2,
      explain: 'A stack pushes and pops items from the top, following LIFO.',
    },
    {
      q: 'In the Pomodoro Technique, what is the standard length of one focus interval?',
      options: ['15 minutes', '25 minutes', '45 minutes', '60 minutes'],
      answer: 1,
      explain: 'A classic Pomodoro session is 25 minutes of focused work followed by a 5-minute break.',
    },
  ];

  // Dynamic streak calculation from completed study sessions and completed tasks
  const streakDays = (() => {
    const daySet = new Set<string>();
    for (const s of store.sessions) {
      daySet.add(new Date(s.createdAt).toDateString());
    }
    for (const tk of richTasks) {
      if (tk.status === 'done' && tk.completedAt) {
        daySet.add(new Date(tk.completedAt).toDateString());
      }
    }
    let streak = 0;
    const cursor = new Date();
    if (!daySet.has(cursor.toDateString())) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (daySet.has(cursor.toDateString())) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  })();

  const completedTasksCount = store.tasks.filter((t) => t.status === 'done').length;
  const completedSessionsCount = store.sessions.length;

  const todayMinutes = store.sessions.reduce((sum, s) => sum + s.durationMin, 0);
  const pendingTasks = store.tasks.filter((t) => t.status !== 'done').length;

  const upcomingExam = store.events
    .filter((e) => e.type === 'exam')
    .map((e) => {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const startOfTarget = new Date(e.startAt);
      startOfTarget.setHours(0, 0, 0, 0);
      const daysLeft = Math.ceil((startOfTarget.getTime() - startOfToday.getTime()) / 86400000);
      return { event: e, daysLeft };
    })
    .filter((item) => item.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft)[0];

  const examBadgeColor =
    upcomingExam === undefined
      ? ''
      : upcomingExam.daysLeft <= 3
        ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300'
        : upcomingExam.daysLeft <= 7
          ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
          : 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B0F19] dark:text-slate-100">
      {/* Floating Pomodoro circle pop-up (top-right corner when away from Pomodoro) */}
      {pomodoroTimer.running && activeSection !== 'pomodoro' && (
        <button
          onClick={() => setSection('pomodoro')}
          title="Return to Pomodoro"
          aria-label={`Pomodoro timer ${floatingMins}:${floatingSecs}`}
          className="fixed right-4 top-4 z-50 flex h-16 w-16 items-center justify-center rounded-full border border-blue-400/50 bg-white/75 text-sm font-semibold tabular-nums text-blue-600 shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-white/90 dark:border-blue-400/40 dark:bg-slate-900/75 dark:text-blue-400 dark:hover:bg-slate-900/90"
        >
          {floatingMins}:{floatingSecs}
        </button>
      )}
      {/* Floating Countdown Timer circle pop-up */}
      {countdownTimer.running && activeSection !== 'timer' && (
        <button
          onClick={() => setSection('timer')}
          title="Return to Timer"
          aria-label={`Countdown timer ${timerFloatingMins}:${timerFloatingSecs}`}
          className={`fixed right-4 z-50 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/50 bg-white/75 text-sm font-semibold tabular-nums text-emerald-600 shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-white/90 dark:border-emerald-400/40 dark:bg-slate-900/75 dark:text-emerald-400 dark:hover:bg-slate-900/90 ${
            pomodoroTimer.running && activeSection !== 'pomodoro' ? 'top-24' : 'top-4'
          }`}
        >
          {timerFloatingMins}:{timerFloatingSecs}
        </button>
      )}
      {sessionPlannerTimer.running && activeSection !== 'session-planner' && (
        <button
          onClick={() => setSection('session-planner')}
          title="Return to Session Planner Timer"
          aria-label={`Session Planner Timer ${plannerFloatingMins}:${plannerFloatingSecs}`}
          className="fixed right-4 top-44 z-50 flex h-16 w-16 items-center justify-center rounded-full border border-amber-400/60 bg-white/85 text-sm font-semibold tabular-nums text-amber-700 shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-amber-50 dark:border-amber-400/50 dark:bg-slate-900/85 dark:text-amber-300 dark:hover:bg-amber-950/60"
        >
          {plannerFloatingMins}:{plannerFloatingSecs}
        </button>
      )}
      {/* Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 md:flex">
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <img src="/favicon.svg" alt="To Do Lists logo" className="h-7 w-7 rounded-lg" />
            <span className="text-sm font-semibold tracking-tight">To Do Lists</span>
          </div>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                {t.nav[item.id as keyof typeof t.nav] ?? item.label}
              </button>
            );
          })}
        </nav>
        <div className="border-t border-slate-200 px-4 py-3 text-[11px] text-slate-400 dark:border-slate-800">
          To Do Lists by{' '}
          <a
            href="https://myo-jet-aung.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-500 hover:underline"
          >
            Myo Jet Aung
          </a>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <img src="/favicon.svg" alt="To Do Lists logo" className="h-7 w-7 rounded-lg" />
                <span className="text-sm font-semibold tracking-tight">To Do Lists</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      active
                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                    {t.nav[item.id as keyof typeof t.nav] ?? item.label}
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-slate-200 px-4 py-3 text-[11px] text-slate-400 dark:border-slate-800">
              To Do Lists by{' '}
              <a
                href="https://myo-jet-aung.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-500 hover:underline"
              >
                Myo Jet Aung
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-[3.5rem] flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-950 sm:px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-sm font-semibold capitalize tracking-tight sm:text-base">
              {t.nav[activeSection as keyof typeof t.nav] ?? navItems.find((i) => i.id === activeSection)?.label ?? t.nav.dashboard}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 sm:gap-2.5">
            <VisitorBadge />
            <InstallAppButton />
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-full border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 md:hidden"
            >
              {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={toggleLanguage}
              title="Switch English / Myanmar"
              className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold leading-normal text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:px-3 sm:py-1.5"
            >
              {language === 'en' ? 'EN / မြန်မာ' : 'မြန်မာ / EN'}
            </button>
            {upcomingExam && (
              <button
                onClick={() => {
                  store.setFocusedCalendarDate(upcomingExam.event.startAt.slice(0, 10));
                  setSection('calendar');
                }}
                title={`Next exam: ${upcomingExam.event.title}`}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-medium transition hover:opacity-85 sm:px-2.5 ${examBadgeColor}`}
              >
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden max-w-[140px] truncate sm:inline">{upcomingExam.event.title}</span>
                <span className="tabular-nums font-semibold">
                  {upcomingExam.daysLeft === 0
                    ? 'Today'
                    : upcomingExam.daysLeft === 1
                      ? '1d left'
                      : `${upcomingExam.daysLeft}d left`}
                </span>
              </button>
            )}
            {store.showDashboardStreak && (
              <span className="hidden items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 sm:inline-flex">
                <Flame className="h-3.5 w-3.5" /> {streakDays} day{streakDays === 1 ? '' : 's'} streak
              </span>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 p-3 sm:p-5 md:p-6">
          {activeSection === 'dashboard' && <DashboardView />}

          {activeSection === 'tasks' && <TasksView />}

          {activeSection === 'notes' && (
            <div className="space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newNoteTitle.trim()) return;
                  if (editingNoteId) {
                    store.updateNote(editingNoteId, newNoteTitle.trim(), newNoteBody.trim());
                  } else {
                    store.addNote(newNoteTitle.trim(), newNoteBody.trim());
                  }
                  if (newNoteTaskId) {
                    const created = useStudyStore.getState().notes[0];
                    if (created) {
                      const next = { ...noteTaskLinks, [created.id]: newNoteTaskId };
                      setNoteTaskLinks(next);
                      try {
                        localStorage.setItem('studyos-note-task-links', JSON.stringify(next));
                      } catch {
                        // ignore
                      }
                    }
                  }
                  setNewNoteTitle('');
                  setNewNoteBody('');
                  setNewNoteTaskId('');
                  setEditingNoteId(null);
                }}
                className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <input
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  placeholder="Note title..."
                  className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm font-medium outline-none focus:border-blue-500 dark:border-slate-700"
                />
                <textarea
                  value={newNoteBody}
                  onChange={(e) => setNewNoteBody(e.target.value)}
                  placeholder="Write your lecture notes..."
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={newNoteTaskId}
                    onChange={(e) => setNewNoteTaskId(e.target.value)}
                    aria-label="Link to a task"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <option value="">Link to task (optional)</option>
                    {richTasks
                      .filter((t) => !t.archived)
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                  </select>
                  <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-600">
                    <Plus className="h-4 w-4" /> {editingNoteId ? 'Update Note' : 'Save Note'}
                  </button>
                  {editingNoteId && (
                    <button type="button" onClick={() => { setEditingNoteId(null); setNewNoteTitle(''); setNewNoteBody(''); }} className="rounded-lg px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      exportToExcel(
                        'studyos-notes',
                        'Notes',
                        ['Title', 'Folder', 'Content', 'Bookmarked'],
                        store.notes.map((n) => [n.title, n.folder, n.content, n.bookmarked ? 'Yes' : 'No']),
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Download className="h-4 w-4" /> Export Excel
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {store.notes.map((n) => {
                  const linkedTaskId = noteTaskLinks[n.id];
                  const linkedTask = linkedTaskId
                    ? richTasks.find((t) => t.id === linkedTaskId)
                    : undefined;
                  return (
                  <div key={n.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-2 flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-semibold">{n.title}</h3>
                        <p className="text-xs text-slate-400">{n.folder}</p>
                        {linkedTask && (
                          <button
                            type="button"
                            onClick={() => setSection('tasks')}
                            className="mt-1 inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600 hover:underline dark:bg-blue-500/10 dark:text-blue-400"
                          >
                            <CheckSquare className="h-3 w-3" /> {linkedTask.title}
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => store.toggleNoteBookmark(n.id)} aria-label="Bookmark note">
                          <Bookmark className={`h-4 w-4 ${n.bookmarked ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                        </button>
                        <button onClick={() => { setEditingNoteId(n.id); setNewNoteTitle(n.title); setNewNoteBody(n.content); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-slate-400 hover:text-blue-500" aria-label="Edit note">
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button onClick={() => store.deleteNote(n.id)} className="text-slate-400 hover:text-red-500" aria-label="Delete note">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{n.content}</p>
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeSection === 'draw' && <DrawCanvas />}

          {activeSection === 'pomodoro' && <PomodoroView />}
          {activeSection === 'session-planner' && <SessionPlannerView />}
          {activeSection === 'stopwatch' && <StopwatchView />}
          {activeSection === 'timer' && <CountdownTimerView />}
          {activeSection === 'analytics' && <AnalyticsView />}
          {activeSection === 'achievements' && <AchievementsView />}
          {activeSection === 'guide' && <UserGuideView />}
          {activeSection === 'feedback' && <FeedbackView />}

          {activeSection === 'calendar' && <CalendarView />}
          {activeSection === 'flashcards' && <FlashcardsView />}
          {activeSection === 'exams' && <ExamCountdown />}

          {activeSection === 'settings' && <SettingsCenter />}
        </main>
      </div>
    </div>
  );
}
