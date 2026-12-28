import { useMemo, useState } from 'react';
import { Check, Play, RotateCcw } from 'lucide-react';
import { usePomodoroStore } from '../store/usePomodoroStore';

type Plan = { focus: number; break: number; rounds: number };

export function SessionPlannerView() {
  const [plan, setPlan] = useState<Plan>({ focus: 25, break: 5, rounds: 4 });
  const [started, setStarted] = useState(false);
  const [currentBlock, setCurrentBlock] = useState(0);
  const { setMode, setSecondsLeft, setRunning } = usePomodoroStore();

  const blocks = useMemo(() => Array.from({ length: plan.rounds * 2 }, (_, index) => ({
    type: index % 2 === 0 ? 'focus' : 'break',
    minutes: index % 2 === 0 ? plan.focus : plan.break,
    round: Math.floor(index / 2) + 1,
  })), [plan]);

  const startPlanner = () => {
    setStarted(true);
    setCurrentBlock(0);
    setMode('focus');
    setSecondsLeft(plan.focus * 60);
    setRunning(true);
  };

  const resetPlanner = () => {
    setStarted(false);
    setCurrentBlock(0);
    setRunning(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">Session Planner Timer</h2>
        <p className="mt-1 text-sm text-slate-500">Build a focus plan and follow every block in order.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {([['focus', 'Focus minutes', plan.focus, 180], ['break', 'Break minutes', plan.break, 60], ['rounds', 'Rounds', plan.rounds, 20]] as const).map(([key, label, value, max]) => (
            <label key={key} className="text-xs font-medium text-slate-500">{label}
              <input type="number" min="1" max={max} value={value} disabled={started} onChange={(e) => setPlan((p) => ({ ...p, [key]: Math.max(1, Number(e.target.value) || 1) }))} className="mt-1 w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm text-slate-900 disabled:opacity-50 dark:border-slate-700 dark:text-slate-100" />
            </label>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {[{ focus: 25, rest: 5, rounds: 4 }, { focus: 50, rest: 10, rounds: 3 }, { focus: 90, rest: 20, rounds: 2 }].map((preset) => (
            <button key={`${preset.focus}-${preset.rest}-${preset.rounds}`} type="button" disabled={started} onClick={() => setPlan({ focus: preset.focus, break: preset.rest, rounds: preset.rounds })} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800">{preset.focus} min / {preset.rest} min × {preset.rounds}</button>
          ))}
        </div>
        <div className="mt-6 flex gap-2">
          <button type="button" onClick={startPlanner} className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"><Play className="h-4 w-4" /> Start Planner</button>
          <button type="button" onClick={resetPlanner} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium dark:border-slate-700"><RotateCcw className="h-4 w-4" /> Reset</button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between"><h3 className="text-sm font-semibold">Your session blocks</h3><span className="text-xs text-slate-500">{plan.focus} / {plan.break} × {plan.rounds}</span></div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {blocks.map((block, index) => (
            <div key={index} className={`min-w-[112px] rounded-xl border p-3 text-center transition ${started && index === currentBlock ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200 dark:bg-blue-500/10' : index < currentBlock ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10' : 'border-slate-200 dark:border-slate-700'}`}>
              <div className="mb-2 flex justify-center">{index < currentBlock ? <Check className="h-4 w-4 text-emerald-500" /> : <span className={`h-3 w-3 rounded-full ${block.type === 'focus' ? 'bg-blue-500' : 'bg-emerald-500'}`} />}</div>
              <p className="text-xs font-semibold capitalize">{block.type}</p><p className="mt-1 text-lg font-bold tabular-nums">{block.minutes}m</p><p className="text-[11px] text-slate-500">Round {block.round}</p>
            </div>
          ))}
        </div>
        {!started && <p className="mt-3 text-xs text-slate-500">Press Start Planner to highlight the active block.</p>}
      </div>
    </div>
  );
}
