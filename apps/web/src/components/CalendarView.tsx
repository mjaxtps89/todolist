import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { CalendarEventDTO } from '@studyos/shared';
import { useStudyStore } from '../store/useStudyStore';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function CalendarView() {
  const { events, addEvent, focusedCalendarDate, setFocusedCalendarDate } = useStudyStore();
  const [cursor, setCursor] = useState(() => {
    if (focusedCalendarDate) {
      const d = new Date(`${focusedCalendarDate}T00:00:00`);
      if (!Number.isNaN(d.getTime())) return new Date(d.getFullYear(), d.getMonth(), 1);
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(
    () => focusedCalendarDate || new Date().toISOString().slice(0, 10),
  );

  useEffect(() => {
    if (!focusedCalendarDate) return;
    const d = new Date(`${focusedCalendarDate}T00:00:00`);
    if (!Number.isNaN(d.getTime())) {
      setCursor(new Date(d.getFullYear(), d.getMonth(), 1));
      setSelectedDate(focusedCalendarDate);
    }
    setFocusedCalendarDate(null);
  }, [focusedCalendarDate, setFocusedCalendarDate]);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<CalendarEventDTO['type']>('event');

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthLabel = cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const grid: Array<string | null> = [];
    for (let i = 0; i < firstDay; i++) grid.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      grid.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    return grid;
  }, [year, month]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEventDTO[]>();
    for (const e of events) {
      const key = e.startAt.slice(0, 10);
      map.set(key, [...(map.get(key) ?? []), e]);
    }
    return map;
  }, [events]);

  const selectedEvents = eventsByDate.get(selectedDate) ?? [];

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addEvent(title.trim(), type, new Date(`${selectedDate}T09:00:00`).toISOString());
    setTitle('');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Month Grid */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold">{monthLabel}</h3>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mb-2 grid grid-cols-7 text-center text-xs font-medium text-slate-400">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-1">
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((dateStr, idx) => {
            if (!dateStr) return <div key={`empty-${idx}`} className="h-16" />;
            const dayNum = Number(dateStr.slice(8, 10));
            const dayEvents = eventsByDate.get(dateStr) ?? [];
            const isSelected = dateStr === selectedDate;
            const isToday = dateStr === new Date().toISOString().slice(0, 10);

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(dateStr)}
                className={`flex h-16 flex-col items-start justify-between rounded-lg border p-1.5 text-left text-xs transition ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10'
                    : 'border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                }`}
              >
                <span
                  className={`tabular-nums inline-flex h-5 w-5 items-center justify-center rounded-full font-medium ${
                    isToday ? 'bg-blue-500 text-white' : ''
                  }`}
                >
                  {dayNum}
                </span>
                <div className="flex flex-wrap gap-1">
                  {dayEvents.slice(0, 3).map((ev) => (
                    <span
                      key={ev.id}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: ev.color }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Panel */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-xs text-slate-400">Selected Date</p>
          <h3 className="text-sm font-semibold">{selectedDate}</h3>
        </div>

        <form onSubmit={handleAddEvent} className="space-y-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add exam, deadline, or event..."
            className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700"
          />
          <div className="flex gap-2">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as CalendarEventDTO['type'])}
              className="flex-1 rounded-lg border border-slate-200 bg-transparent px-2.5 py-1.5 text-sm dark:border-slate-700"
            >
              <option value="event">Event</option>
              <option value="exam">Exam</option>
              <option value="assignment">Assignment</option>
              <option value="study">Study</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-blue-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-600"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
        </form>

        <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          {selectedEvents.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">No events on this day.</p>
          ) : (
            selectedEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center gap-2.5 rounded-lg border border-slate-100 px-3 py-2 text-sm dark:border-slate-800"
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: ev.color }} />
                <div className="min-w-0">
                  <p className="truncate font-medium">{ev.title}</p>
                  <p className="text-xs capitalize text-slate-400">{ev.type}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
