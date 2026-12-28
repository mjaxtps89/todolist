import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Copy,
  Minus,
  Play,
  Plus,
  Repeat,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  TASK_CATEGORIES,
  TASK_STATUSES,
  useTasksStore,
  type RecurrenceType,
  type RichTask,
  type RichTaskStatus,
  type TaskCategory,
  type TaskPriority,
} from '../store/useTasksStore';
import { useStudyStore } from '../store/useStudyStore';
import { usePomodoroStore } from '../store/usePomodoroStore';
import { DatePicker } from './DatePicker';

type TaskViewMode = 'board' | 'all' | 'overdue' | 'completed';

const PRIORITY_RANK: Record<TaskPriority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  urgent: 'bg-red-100 text-red-700 border border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30',
  high: 'bg-orange-100 text-orange-700 border border-orange-200 dark:bg-orange-500/15 dark:text-orange-400 dark:border-orange-500/30',
  medium: 'bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-500/30',
  low: 'bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
};

const PRIORITY_BORDER: Record<TaskPriority, string> = {
  urgent: 'border-l-4 border-l-red-500',
  high: 'border-l-4 border-l-orange-500',
  medium: 'border-l-4 border-l-blue-500',
  low: 'border-l-4 border-l-emerald-500',
};

const PRIORITY_ICON: Record<TaskPriority, typeof AlertTriangle> = {
  urgent: AlertTriangle,
  high: ArrowUp,
  medium: Minus,
  low: ArrowDown,
};

const VIEWS: Array<{ id: TaskViewMode; label: string }> = [
  { id: 'all', label: 'All Tasks' },
  { id: 'board', label: 'Board' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Completed' },
];

export function TasksView() {
  const {
    tasks,
    addTask,
    updateTask,
    setStatus,
    deleteTask,
    duplicateTask,
    toggleArchive,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
  } = useTasksStore();
  const { setSection } = useStudyStore();

  const todayStr = new Date().toISOString().slice(0, 10);

  const [view, setView] = useState<TaskViewMode>('all');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<TaskCategory | 'all'>('all');
  const [filterPriority, setFilterPriority] = useState<TaskPriority | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [subtaskDrafts, setSubtaskDrafts] = useState<Record<string, string>>({});
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  // Create form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('study');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [estimatedMin, setEstimatedMin] = useState('');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');
  const [color, setColor] = useState('');

  const activeTasks = useMemo(() => tasks.filter((t) => !t.archived), [tasks]);

  const isOverdue = (t: RichTask) =>
    Boolean(t.dueDate && t.dueDate < todayStr && t.status !== 'done');

  // Smart suggestion: highest priority active task, breaking ties by soonest due date
  const suggestedTask = useMemo(() => {
    const candidates = activeTasks.filter((t) => t.status !== 'done');
    if (candidates.length === 0) return null;
    return [...candidates].sort((a, b) => {
      const pDiff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
      if (pDiff !== 0) return pDiff;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return 0;
    })[0] ?? null;
  }, [activeTasks]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeTasks.filter((t) => {
      if (view === 'overdue' && !isOverdue(t)) return false;
      if (view === 'completed' && t.status !== 'done') return false;
      if (filterCategory !== 'all' && t.category !== filterCategory) return false;
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.description.toLowerCase().includes(q) &&
        !t.tags.some((tag) => tag.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [activeTasks, view, search, filterCategory, filterPriority, todayStr]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      description: '',
      category,
      priority,
      status: 'todo',
      dueDate: dueDate || undefined,
      estimatedMin: estimatedMin ? Math.max(1, Number(estimatedMin)) : undefined,
      recurrence,
      color: color || undefined,
      tags: [],
      subtasks: [],
    });
    setTitle('');
    setDueDate('');
    setEstimatedMin('');
    setRecurrence('none');
    setColor('');
  };

  const startFocusFromTask = (task: RichTask) => {
    usePomodoroStore.getState().setLabel(task.title);
    setSection('pomodoro');
  };

  const getCategoryMeta = (id: TaskCategory) =>
    TASK_CATEGORIES.find((c) => c.id === id) ?? TASK_CATEGORIES[0]!;

  const renderTaskCard = (task: RichTask) => {
    const cat = getCategoryMeta(task.category);
    const expanded = expandedId === task.id;
    const overdue = isOverdue(task);
    const subDone = task.subtasks.filter((s) => s.done).length;
    const subTotal = task.subtasks.length;
    const subPct = subTotal > 0 ? Math.round((subDone / subTotal) * 100) : 0;

    const PriorityIcon = PRIORITY_ICON[task.priority];

    return (
      <div
        key={task.id}
        draggable={view === 'board'}
        onDragStart={() => setDraggedTaskId(task.id)}
        style={task.color ? { borderLeftColor: task.color, borderLeftWidth: '4px' } : undefined}
        className={`rounded-xl border bg-white p-4 transition dark:bg-slate-900 ${
          task.color ? '' : PRIORITY_BORDER[task.priority]
        } ${
          overdue
            ? 'border-red-200 dark:border-red-500/40'
            : 'border-slate-200 hover:border-blue-300 dark:border-slate-800 dark:hover:border-blue-500/40'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <button
              onClick={() => setStatus(task.id, task.status === 'done' ? 'todo' : 'done')}
              aria-label="Toggle task completion"
              className="mt-0.5 shrink-0"
            >
              {task.status === 'done' ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              ) : (
                <Circle className="h-5 w-5 text-slate-300 hover:text-blue-500" />
              )}
            </button>

            <div className="min-w-0 flex-1">
              <p
                className={`text-sm font-medium ${
                  task.status === 'done'
                    ? 'text-slate-400 line-through'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {task.title}
              </p>

              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {cat.emoji} {cat.label}
                </span>
                <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium capitalize ${PRIORITY_STYLE[task.priority]}`}>
                  <PriorityIcon className="h-3 w-3" />
                  {task.priority}
                </span>
                {task.dueDate && (
                  <span
                    className={`rounded-md px-2 py-0.5 font-medium tabular-nums ${
                      overdue
                        ? 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {overdue ? `Overdue · ${task.dueDate}` : task.dueDate === todayStr ? 'Today' : task.dueDate}
                  </span>
                )}
                {task.estimatedMin && (
                  <span className="inline-flex items-center gap-1 text-slate-400 tabular-nums">
                    <Clock className="h-3 w-3" /> {task.estimatedMin}m
                  </span>
                )}
                {task.recurrence !== 'none' && (
                  <span className="inline-flex items-center gap-1 capitalize text-slate-400">
                    <Repeat className="h-3 w-3" /> {task.recurrence}
                  </span>
                )}
                {subTotal > 0 && (
                  <span className="tabular-nums text-slate-400">
                    {subDone}/{subTotal} subtasks ({subPct}%)
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              onClick={() => startFocusFromTask(task)}
              title="Start Pomodoro focus session"
              className="rounded-md p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"
            >
              <Play className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setExpandedId(expanded ? null : task.id)}
              title="Details & subtasks"
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Subtask Progress Bar */}
        {subTotal > 0 && (
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{ width: `${subPct}%` }}
            />
          </div>
        )}

        {/* Expanded Details */}
        {expanded && (
          <div className="mt-4 space-y-3 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
            <textarea
              value={task.description}
              onChange={(e) => updateTask(task.id, { description: e.target.value })}
              placeholder="Add description or notes..."
              rows={2}
              className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-xs outline-none focus:border-blue-500 dark:border-slate-700"
            />

            {/* Status & Color selector */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-500">Status:</span>
                <select
                  value={task.status}
                  onChange={(e) => setStatus(task.id, e.target.value as RichTaskStatus)}
                  className="rounded-md border border-slate-200 bg-transparent px-2 py-1 text-xs dark:border-slate-700"
                >
                  {TASK_STATUSES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-500">
                <span>Color:</span>
                <input
                  type="color"
                  value={task.color ?? '#3B82F6'}
                  onChange={(e) => updateTask(task.id, { color: e.target.value })}
                  aria-label="Task color"
                  className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                />
              </label>
              {task.color && (
                <button
                  type="button"
                  onClick={() => updateTask(task.id, { color: undefined })}
                  className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  Reset color
                </button>
              )}
            </div>

            {/* Subtasks */}
            <div className="space-y-1.5">
              <p className="font-medium text-slate-500">Subtasks</p>
              {task.subtasks.map((st) => (
                <div key={st.id} className="flex items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={st.done}
                      onChange={() => toggleSubtask(task.id, st.id)}
                      className="h-3.5 w-3.5 accent-blue-500"
                    />
                    <span className={st.done ? 'text-slate-400 line-through' : ''}>{st.title}</span>
                  </label>
                  <button
                    onClick={() => deleteSubtask(task.id, st.id)}
                    className="text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = (subtaskDrafts[task.id] ?? '').trim();
                  if (!val) return;
                  addSubtask(task.id, val);
                  setSubtaskDrafts((p) => ({ ...p, [task.id]: '' }));
                }}
                className="flex gap-1.5 pt-1"
              >
                <input
                  value={subtaskDrafts[task.id] ?? ''}
                  onChange={(e) => setSubtaskDrafts((p) => ({ ...p, [task.id]: e.target.value }))}
                  placeholder="Add subtask..."
                  className="flex-1 rounded-md border border-slate-200 bg-transparent px-2.5 py-1 outline-none focus:border-blue-500 dark:border-slate-700"
                />
                <button
                  type="submit"
                  className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                >
                  Add
                </button>
              </form>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
              <button
                onClick={() => duplicateTask(task.id)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Copy className="h-3 w-3" /> Duplicate
              </button>
              <button
                onClick={() => toggleArchive(task.id)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Archive className="h-3 w-3" /> Archive
              </button>
              <button
                onClick={() => deleteTask(task.id)}
                className="ml-auto inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
              >
                <Trash2 className="h-3 w-3" /> Delete
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Smart Task Suggestion */}
      {suggestedTask && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 dark:border-blue-500/30 dark:bg-blue-500/10">
          <div className="flex items-center gap-2.5 text-sm">
            <Sparkles className="h-4 w-4 shrink-0 text-blue-500" />
            <div>
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">Suggested Next: </span>
              <span className="font-medium text-slate-900 dark:text-slate-100">{suggestedTask.title}</span>
            </div>
          </div>
          <button
            onClick={() => startFocusFromTask(suggestedTask)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600"
          >
            <Play className="h-3.5 w-3.5" /> Start Focus
          </button>
        </div>
      )}

      {/* View Switcher */}
      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            onClick={() => setView(v.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              view === v.id
                ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleCreate}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add assignment, study goal, or task..."
          className="min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as TaskCategory)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
        >
          {TASK_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.emoji} {c.label}
            </option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskPriority)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <DatePicker value={dueDate} onChange={setDueDate} placeholder="Due date" />
        <input
          type="number"
          min={1}
          max={720}
          value={estimatedMin}
          onChange={(e) => setEstimatedMin(e.target.value)}
          placeholder="Min"
          aria-label="Estimated minutes"
          className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
        />
        <select
          value={recurrence}
          onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
          aria-label="Recurrence"
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="none">No repeat</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
        <label
          title="Custom task color"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
        >
          <input
            type="color"
            value={color || '#3B82F6'}
            onChange={(e) => setColor(e.target.value)}
            aria-label="Task color"
            className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
          />
          <span>Color</span>
        </label>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          <Plus className="h-4 w-4" /> Add Task
        </button>
      </form>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value as TaskCategory | 'all')}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="all">All Categories</option>
          {TASK_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.emoji} {c.label}
            </option>
          ))}
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value as TaskPriority | 'all')}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="all">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* Content */}
      {view === 'board' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {TASK_STATUSES.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedTaskId) {
                    setStatus(draggedTaskId, col.id);
                    setDraggedTaskId(null);
                  }
                }}
                className="min-h-[220px] space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {col.label}
                  </span>
                  <span className="tabular-nums rounded-full bg-slate-200/70 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    {colTasks.length}
                  </span>
                </div>
                {colTasks.map(renderTaskCard)}
              </div>
            );
          })}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-400 dark:border-slate-800 dark:bg-slate-900">
          No tasks in this view yet.
        </div>
      ) : (
        <div className="space-y-2.5">{filteredTasks.map(renderTaskCard)}</div>
      )}
    </div>
  );
}
