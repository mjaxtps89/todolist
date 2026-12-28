import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CalendarDays,
  CheckCircle2,
  FileText,
  Flame,
  Lock,
  Sparkles,
  Timer,
} from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import { useT } from '../lib/i18n';

const STORAGE_KEY = 'studyos-achievements-unlocked';

interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: 'Focus' | 'Tasks' | 'Notes' | 'Exams';
  target: number;
  current: number;
  icon: typeof Award;
}

export function AchievementsView() {
  const { sessions, tasks, notes, events } = useStudyStore();
  const t = useT();
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [unlockedMap, setUnlockedMap] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  const totalFocusMin = useMemo(
    () => sessions.reduce((sum, s) => sum + s.durationMin, 0),
    [sessions],
  );
  const doneTasks = useMemo(
    () => tasks.filter((t) => t.status === 'done').length,
    [tasks],
  );
  const bookmarkedNotes = useMemo(
    () => notes.filter((n) => n.bookmarked).length,
    [notes],
  );
  const examCount = useMemo(
    () => events.filter((e) => e.type === 'exam').length,
    [events],
  );

  const achievements: AchievementDef[] = useMemo(
    () => [
      {
        id: 'first-focus',
        title: 'First Focus',
        description: 'Complete 1 focus session.',
        category: 'Focus',
        target: 1,
        current: sessions.length,
        icon: Timer,
      },
      {
        id: 'focus-60',
        title: 'Deep Hour',
        description: 'Log 60 minutes of focused study.',
        category: 'Focus',
        target: 60,
        current: totalFocusMin,
        icon: Flame,
      },
      {
        id: 'focus-300',
        title: 'Marathon Mind',
        description: 'Log 300 minutes (5 hours) of focused study.',
        category: 'Focus',
        target: 300,
        current: totalFocusMin,
        icon: Sparkles,
      },
      {
        id: 'first-task',
        title: 'Getting Started',
        description: 'Complete your first task.',
        category: 'Tasks',
        target: 1,
        current: doneTasks,
        icon: CheckCircle2,
      },
      {
        id: 'task-5',
        title: 'Task Finisher',
        description: 'Complete 5 tasks.',
        category: 'Tasks',
        target: 5,
        current: doneTasks,
        icon: Award,
      },
      {
        id: 'task-15',
        title: 'Productivity Pro',
        description: 'Complete 15 tasks.',
        category: 'Tasks',
        target: 15,
        current: doneTasks,
        icon: Award,
      },
      {
        id: 'first-note',
        title: 'Note Taker',
        description: 'Save your first study note.',
        category: 'Notes',
        target: 1,
        current: notes.length,
        icon: FileText,
      },
      {
        id: 'bookmark-3',
        title: 'Curator',
        description: 'Bookmark 3 important notes.',
        category: 'Notes',
        target: 3,
        current: bookmarkedNotes,
        icon: FileText,
      },
      {
        id: 'first-exam',
        title: 'Exam Ready',
        description: 'Schedule your first exam in the Exam Counter.',
        category: 'Exams',
        target: 1,
        current: examCount,
        icon: CalendarDays,
      },
    ],
    [sessions.length, totalFocusMin, doneTasks, notes.length, bookmarkedNotes, examCount],
  );

  // Persist unlock timestamps to localStorage
  useEffect(() => {
    let changed = false;
    const next = { ...unlockedMap };
    const now = new Date().toISOString();
    for (const a of achievements) {
      if (a.current >= a.target && !next[a.id]) {
        next[a.id] = now;
        changed = true;
      }
    }
    if (changed) {
      setUnlockedMap(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [achievements, unlockedMap]);

  const unlockedCount = achievements.filter((a) => a.current >= a.target).length;
  const overallPct = Math.round((unlockedCount / achievements.length) * 100);

  const visible = achievements.filter((a) => {
    const isUnlocked = a.current >= a.target;
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">{t.achievements.unlockedTitle}</p>
            <p className="tabular-nums mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
              {unlockedCount} / {achievements.length}
              <span className="ml-2 text-sm font-normal text-slate-400">({overallPct}%)</span>
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs dark:border-slate-700 dark:bg-slate-950">
            {(['all', 'unlocked', 'locked'] as const).map((key) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`rounded-md px-3 py-1.5 font-medium capitalize transition ${
                  filter === key
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {key === 'all' ? t.achievements.all : key === 'unlocked' ? t.achievements.unlocked : t.achievements.locked}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-300"
            style={{ width: `${overallPct}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] text-slate-400">
          {t.achievements.localNote}
        </p>
      </div>

      {/* Badges Grid */}
      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-400 dark:border-slate-800 dark:bg-slate-900">
          {t.achievements.noneInFilter}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((a) => {
            const Icon = a.icon;
            const unlocked = a.current >= a.target;
            const pct = Math.min(100, Math.round((a.current / a.target) * 100));
            const earnedAt = unlockedMap[a.id];
            const earnedDate = earnedAt ? new Date(earnedAt).toLocaleDateString() : null;

            return (
              <div
                key={a.id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition ${
                  unlocked
                    ? 'border-blue-200 bg-white dark:border-blue-500/30 dark:bg-slate-900'
                    : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/50'
                }`}
              >
                <div>
                  <div className="mb-3 flex items-start justify-between">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        unlocked
                          ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
                          : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                      }`}
                    >
                      {unlocked ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {a.category}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{a.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{a.description}</p>
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="tabular-nums font-medium text-slate-600 dark:text-slate-300">
                      {Math.min(a.current, a.target)} / {a.target}
                    </span>
                    <span className={unlocked ? 'font-medium text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}>
                      {unlocked ? (earnedDate ? `${t.achievements.earned} ${earnedDate}` : t.achievements.unlocked) : `${pct}%`}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${
                        unlocked ? 'bg-emerald-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
