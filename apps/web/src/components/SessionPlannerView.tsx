import { useEffect, useMemo, useState } from 'react';
import { Check, Minimize2, Play, RotateCcw, Maximize2 } from 'lucide-react';
import { usePomodoroStore } from '../store/usePomodoroStore';

type Plan = { focus: number; break: number; rounds: number };

export function SessionPlannerView() {
  const [plan, setPlan] = useState<Plan>({ focus: 25, break: 5, rounds: 4 });
  const [started, setStarted] = useState(false);
  const [currentBlock, setCurrentBlock] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const { secondsLeft, running, setMode, setSecondsLeft, setRunning } = usePomodoroStore();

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
    setFullscreen(true);
    document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const resetPlanner = () => {
    setStarted(false);
    setCurrentBlock(0);
    setSecondsLeft(plan.focus * 60);
    setRunning(false);
    setFullscreen(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };

  const exitFocusMode = () => {
    setFullscreen(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };

  useEffect(() => {
    if (!started || secondsLeft !== 0) return;
    const next = currentBlock + 1;
    if (next >= blocks.length) {
      setRunning(false);
      return;
    }
    const nextBlock = blocks[next];
    if (!nextBlock) return;
    setCurrentBlock(next);
    setMode(nextBlock.type === 'focus' ? 'focus' : 'short');
    setSecondsLeft(nextBlock.minutes * 60);
    setRunning(true);
  }, [blocks, currentBlock, secondsLeft, setMode, setRunning, setSecondsLeft, started]);

  const formatTime = (value: number) => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
  const currentDuration = (blocks[currentBlock]?.minutes ?? plan.focus) * 60;
  const blockProgress = Math.min(1, Math.max(0, (currentDuration - secondsLeft) / Math.max(1, currentDuration)));

  return (
    <div className="space-y-6">
      {!started && <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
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
          <button type="button" onClick={() => setFullscreen(true)} disabled={!started} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium disabled:opacity-40 dark:border-slate-700"><Maximize2 className="h-4 w-4" /> Focus Mode</button>
          <button type="button" onClick={resetPlanner} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium dark:border-slate-700"><RotateCcw className="h-4 w-4" /> Reset</button>
        </div>
      </div>}

      {started && !fullscreen && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase tracking-wider text-blue-500">{blocks[currentBlock]?.type} · Round {blocks[currentBlock]?.round}</p>
          <div className="my-5 text-7xl font-semibold tabular-nums tracking-tight">{formatTime(secondsLeft)}</div>
          <button type="button" onClick={() => setFullscreen(true)} className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white">Open Focus Mode</button>
        </div>
      )}

      {fullscreen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#070B14] px-6 py-8 text-white">
          <button type="button" onClick={exitFocusMode} className="absolute right-6 top-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/15"><Minimize2 className="h-3.5 w-3.5" /> Exit Focus Mode</button>
          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center">
            <p className="text-center text-sm font-medium uppercase tracking-[0.3em] text-blue-300">{blocks[currentBlock]?.type ?? 'complete'} · Round {blocks[currentBlock]?.round ?? plan.rounds}</p>
            <div className="mt-5 text-center text-[clamp(5rem,18vw,14rem)] font-semibold leading-none tabular-nums tracking-tight">{formatTime(secondsLeft)}</div>
            <div className="mt-10 overflow-x-auto pb-5">
              <div className="relative flex min-w-[680px] gap-2 pt-5">
                <div className="absolute left-0 right-0 top-0 h-1 rounded-full bg-white/15"><div className="h-full rounded-full bg-blue-400 transition-all duration-1000" style={{ width: `${((currentBlock + blockProgress) / Math.max(1, blocks.length)) * 100}%` }} /></div>
                {blocks.map((block, index) => <div key={index} className={`relative flex-1 rounded-xl border p-3 text-center ${index === currentBlock ? 'border-blue-400 bg-blue-500/20' : index < currentBlock ? 'border-emerald-400/40 bg-emerald-500/10' : 'border-white/10 bg-white/5'}`}><p className="text-xs font-semibold capitalize">{block.type}</p><p className="mt-1 text-lg font-bold">{block.minutes}m</p><p className="text-[11px] text-white/50">{index < currentBlock ? 'Done' : `Round ${block.round}`}</p></div>)}
              </div>
            </div>
            <div className="mt-4 flex justify-center gap-3"><button type="button" onClick={() => setRunning(!running)} className="rounded-full bg-white px-6 py-2.5 text-sm font-medium text-slate-900">{running ? 'Pause' : 'Resume'}</button><button type="button" onClick={resetPlanner} className="rounded-full bg-white/10 px-6 py-2.5 text-sm font-medium text-white hover:bg-white/20">Reset</button></div>
          </div>
        </div>
      )}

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
