import { useMemo, useState } from 'react';
import { CalendarDays, Plus, Trash2 } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import { DatePicker } from './DatePicker';
import { useT } from '../lib/i18n';

function getDaysLeft(targetIso: string): number {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(targetIso);
  const targetStart = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  return Math.round((targetStart - todayStart) / 86_400_000);
}

export function ExamCountdown() {
  const { events, addEvent, deleteEvent } = useStudyStore();
  const t = useT();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');

  const exams = useMemo(
    () =>
      events
        .filter((e) => e.type === 'exam')
        .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()),
    [events],
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    addEvent(title.trim(), 'exam', new Date(`${date}T00:00:00`).toISOString());
    setTitle('');
    setDate('');
  };

  return (
    <div className="space-y-6">
      {/* Add Exam Form */}
      <form
        onSubmit={handleAdd}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.exams.placeholder}
          className="min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:focus:bg-slate-900"
        />
        <DatePicker value={date} onChange={setDate} placeholder={t.exams.datePlaceholder} />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-600"
        >
          <Plus className="h-4 w-4" /> {t.exams.addExam}
        </button>
      </form>

      {/* Exam Cards */}
      {exams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <CalendarDays className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{t.exams.emptyTitle}</p>
          <p className="mt-1 text-xs text-slate-400">{t.exams.emptyDesc}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {exams.map((exam) => {
            const d = new Date(exam.startAt);
            const monthShort = d.toLocaleDateString(undefined, { month: 'short' }).toUpperCase();
            const dayNum = d.getDate();
            const fullDate = d.toLocaleDateString(undefined, {
              weekday: 'short',
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });
            const daysLeft = getDaysLeft(exam.startAt);

            const badgeStyle =
              daysLeft < 0
                ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                : daysLeft <= 3
                  ? 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400'
                  : daysLeft <= 7
                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
                    : 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400';

            return (
              <div
                key={exam.id}
                className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40"
              >
                {/* Calendar Tear-Off Badge */}
                <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950">
                  <span className="w-full bg-blue-500 py-0.5 text-center text-[10px] font-semibold tracking-wider text-white">
                    {monthShort}
                  </span>
                  <span className="tabular-nums flex flex-1 items-center text-xl font-bold text-slate-900 dark:text-white">
                    {dayNum}
                  </span>
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {exam.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">{fullDate}</p>
                  <span className={`mt-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${badgeStyle}`}>
                    {daysLeft < 0
                      ? t.common.passed
                      : daysLeft === 0
                        ? t.common.today
                        : daysLeft === 1
                          ? `1 ${t.common.dayLeft}`
                          : `${daysLeft} ${t.common.daysLeft}`}
                  </span>
                </div>

                <button
                  onClick={() => deleteEvent(exam.id)}
                  aria-label="Delete exam"
                  className="self-start rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
