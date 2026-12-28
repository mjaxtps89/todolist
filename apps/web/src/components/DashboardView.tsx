import { useMemo } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Download,
  FileDown,
  FileText,
  Layers,
  Play,
  Plus,
  Timer,
} from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import { useTasksStore } from '../store/useTasksStore';
import { usePomodoroStore } from '../store/usePomodoroStore';
import { useT } from '../lib/i18n';
import { exportOverallExcel, exportOverallPdf, type OverallExportData } from '../lib/exportExcel';

export function DashboardView() {
  const {
    sessions,
    notes,
    events,
    pomodoro,
    showDashboardQuickStats,
    showDashboardDeadlines,
    setSection,
    setFocusedCalendarDate,
  } = useStudyStore();
  const { tasks, setStatus } = useTasksStore();
  const t = useT();

  const todayStr = new Date().toISOString().slice(0, 10);

  const todayMinutes = useMemo(
    () =>
      sessions
        .filter((s) => s.createdAt.slice(0, 10) === todayStr)
        .reduce((sum, s) => sum + s.durationMin, 0),
    [sessions, todayStr],
  );

  const goalPct = Math.min(100, Math.round((todayMinutes / Math.max(1, pomodoro.dailyTargetMin)) * 100));

  const activeTasks = useMemo(() => tasks.filter((tk) => !tk.archived), [tasks]);
  const pendingTasks = activeTasks.filter((tk) => tk.status !== 'done');
  const upcomingTasks = pendingTasks.slice(0, 5);

  const upcomingEvents = useMemo(
    () =>
      [...events]
        .filter((e) => e.startAt.slice(0, 10) >= todayStr)
        .sort((a, b) => a.startAt.localeCompare(b.startAt))
        .slice(0, 5),
    [events, todayStr],
  );

  const buildExportData = (): OverallExportData => ({
    generatedAt: new Date().toLocaleString(),
    summary: [
      { label: 'Study Time Today', value: `${todayMinutes} min` },
      { label: 'Pending Tasks', value: String(pendingTasks.length) },
      { label: 'Total Notes', value: String(notes.length) },
      { label: 'Scheduled Exams', value: String(events.filter((e) => e.type === 'exam').length) },
    ],
    tasks: activeTasks.map((tk) => ({
      title: tk.title,
      category: tk.category,
      priority: tk.priority,
      status: tk.status,
      dueDate: tk.dueDate ?? '',
      estimatedMin: tk.estimatedMin ? String(tk.estimatedMin) : '',
    })),
    notes: notes.map((n) => ({
      title: n.title,
      folder: n.folder,
      bookmarked: n.bookmarked ? 'Yes' : 'No',
      content: n.content,
    })),
    events: events.map((e) => ({
      title: e.title,
      type: e.type,
      date: new Date(e.startAt).toLocaleDateString(),
    })),
    sessions: sessions.map((s) => ({
      title: s.title,
      durationMin: s.durationMin,
      date: new Date(s.createdAt).toLocaleString(),
    })),
  });

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      {showDashboardQuickStats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500">{t.dashboard.studyTimeToday}</p>
            <p className="tabular-nums mt-1 text-2xl font-semibold">
              {todayMinutes} {t.analytics.minutes}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-blue-500 transition-all"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {t.dashboard.goal}: {pomodoro.dailyTargetMin} {t.analytics.minutes} ({goalPct}%)
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500">{t.dashboard.pendingTasks}</p>
            <p className="tabular-nums mt-1 text-2xl font-semibold">{pendingTasks.length}</p>
            <p className="mt-1 text-xs text-slate-400">
              {activeTasks.length} {t.dashboard.total}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500">{t.nav.notes}</p>
            <p className="tabular-nums mt-1 text-2xl font-semibold">{notes.length}</p>
            <p className="mt-1 text-xs text-slate-400">
              {notes.filter((n) => n.bookmarked).length} bookmarked
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500">{t.nav.exams}</p>
            <p className="tabular-nums mt-1 text-2xl font-semibold">
              {events.filter((e) => e.type === 'exam').length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Scheduled</p>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSection('pomodoro')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-blue-600"
        >
          <Timer className="h-3.5 w-3.5" /> Start Focus
        </button>
        <button
          onClick={() => setSection('tasks')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" /> {t.tasks.addTask}
        </button>
        <button
          onClick={() => setSection('notes')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <FileText className="h-3.5 w-3.5" /> {t.nav.notes}
        </button>
        <button
          onClick={() => setSection('flashcards')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Layers className="h-3.5 w-3.5" /> {t.nav.flashcards}
        </button>

        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <button
            onClick={() => exportOverallExcel(buildExportData())}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
          >
            <Download className="h-3.5 w-3.5" /> Export Excel
          </button>
          <button
            onClick={() => exportOverallPdf(buildExportData())}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700 transition hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
          >
            <FileDown className="h-3.5 w-3.5" /> Export PDF
          </button>
        </div>
      </div>

      {/* Main Two-Column Section */}
      <div className={`grid grid-cols-1 gap-6 ${showDashboardDeadlines ? 'lg:grid-cols-2' : ''}`}>
        {/* Upcoming Tasks */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t.dashboard.upcomingTasks}</h2>
            <button
              onClick={() => setSection('tasks')}
              className="text-xs font-medium text-blue-500 hover:underline"
            >
              {t.dashboard.viewAll}
            </button>
          </div>

          {upcomingTasks.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              All caught up! Add a task to get started.
            </p>
          ) : (
            <div className="space-y-2">
              {upcomingTasks.map((tk) => (
                <div
                  key={tk.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2 text-sm dark:border-slate-800"
                >
                  <button
                    onClick={() => setStatus(tk.id, tk.status === 'done' ? 'todo' : 'done')}
                    className="flex min-w-0 items-center gap-2 text-left"
                  >
                    {tk.status === 'done' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                    )}
                    <span className="truncate">{tk.title}</span>
                  </button>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {tk.priority}
                    </span>
                    <button
                      onClick={() => {
                        usePomodoroStore.getState().setLabel(tk.title);
                        setSection('pomodoro');
                      }}
                      title="Start focus"
                      className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-500 dark:hover:bg-blue-500/10"
                    >
                      <Play className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Deadlines */}
        {showDashboardDeadlines && (
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">{t.dashboard.upcomingDeadlines}</h2>
              <button
                onClick={() => setSection('calendar')}
                className="text-xs font-medium text-blue-500 hover:underline"
              >
                {t.nav.calendar}
              </button>
            </div>

            {upcomingEvents.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                No upcoming exams or events scheduled.
              </p>
            ) : (
              <div className="space-y-2">
                {upcomingEvents.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => {
                      setFocusedCalendarDate(e.startAt.slice(0, 10));
                      setSection('calendar');
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-left text-sm transition hover:border-blue-300 dark:border-slate-800 dark:hover:border-blue-500/40"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: e.color }}
                      />
                      <span className="truncate">{e.title}</span>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs text-slate-400 tabular-nums">
                      <Calendar className="h-3 w-3" />
                      {new Date(e.startAt).toLocaleDateString()}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
