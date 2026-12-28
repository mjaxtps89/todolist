import { useEffect, useMemo, useState } from 'react';
import { Maximize2, Minimize2, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useSessionPlannerStore } from '../store/useSessionPlannerStore';
import { usePomodoroStore } from '../store/usePomodoroStore';
import { playTimerAlarm, playTimerSound } from '../lib/sound';

export function SessionPlannerView() {
  const s = useSessionPlannerStore();
  const [focusFullscreen, setFocusFullscreen] = useState(false);
  useEffect(() => {
    if (!focusFullscreen) return;
    const htmlOverflow = document.documentElement.style.overflow;
    const bodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = htmlOverflow; document.body.style.overflow = bodyOverflow; };
  }, [focusFullscreen]);
  const toggleFocusMode = () => {
    setFocusFullscreen((value) => {
      const next = !value;
      if (next) document.documentElement.requestFullscreen?.().catch(() => {});
      else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      return next;
    });
  };
  const timer = s.started;
  const setTimer = (_value: boolean) => {};
  const { soundEnabled, soundStyle, volume, setSoundEnabled, setSoundStyle, setVolume } = usePomodoroStore();
  const blocks = useMemo(() => Array.from({ length: s.rounds * 2 }, (_, i) => ({ type: i % 2 ? 'break' : 'focus', minutes: i % 2 ? s.break : s.focus, round: Math.floor(i / 2) + 1 })), [s.focus, s.break, s.rounds]);
  useEffect(() => { if (!s.running) return; const id = window.setInterval(() => { if (s.secondsLeft === 1 && soundEnabled) playTimerAlarm(soundStyle, volume); s.tick(); }, 1000); return () => window.clearInterval(id); }, [s.running, s.secondsLeft, s.tick, soundEnabled, soundStyle, volume]);
  useEffect(() => { if (s.running) usePomodoroStore.getState().setRunning(false); }, [s.running]);
  useEffect(() => {
    if (!timer) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = focusFullscreen ? 'Exit Focus Mode' : 'Focus Mode';
    button.className = 'fixed right-6 top-6 z-[60] rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs text-amber-700 shadow-sm dark:bg-slate-900';
    button.onclick = toggleFocusMode;
    document.body.appendChild(button);
    return () => button.remove();
  }, [timer, focusFullscreen]);
  const current = blocks[s.currentBlock] ?? blocks[0]!; const fmt = (v: number) => `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`; const exit = () => { s.reset(); };
  const update = (key: 'focus' | 'break' | 'rounds', value: number) => s.setPlan({ focus: key === 'focus' ? value : s.focus, break: key === 'break' ? value : s.break, rounds: key === 'rounds' ? value : s.rounds });
  const startPlanner = () => { usePomodoroStore.getState().setRunning(false); s.start(); setTimer(true); };
  if (timer) return <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-500/30 dark:bg-amber-500/10"><div className="flex justify-between"><div><p className="text-xs uppercase text-amber-600">Session Planner Timer</p><p className="mt-1 text-sm font-semibold capitalize">{current.type} · Round {current.round}</p></div><button onClick={exit} className="rounded-lg border border-amber-300 px-3 py-1.5 text-xs text-amber-700">Exit to Planner</button></div><div className="my-8 text-center text-7xl font-semibold tabular-nums text-amber-950 dark:text-amber-50">{fmt(s.secondsLeft)}</div><div className="flex gap-2 overflow-x-auto">{blocks.map((b, i) => <div key={i} className={`min-w-[100px] flex-1 rounded-lg border p-3 text-center ${i === s.currentBlock ? 'border-amber-500 bg-amber-100' : 'border-amber-200'}`}><p className="text-xs font-semibold capitalize">{i < s.currentBlock ? 'Done' : b.type}</p><p className="text-sm font-bold">{b.minutes}m</p></div>)}</div><div className="mt-5 flex justify-center gap-2"><button onClick={() => s.setRunning(!s.running)} className="rounded-lg bg-amber-500 px-5 py-2 text-sm text-white">{s.running ? 'Pause' : 'Resume'}</button><button onClick={exit} className="inline-flex items-center gap-2 rounded-lg border border-amber-300 px-4 py-2 text-sm text-amber-700"><RotateCcw className="h-4 w-4" /> Reset</button></div></div>;
  return <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"><h2 className="text-lg font-semibold">Session Planner Timer</h2><p className="mt-1 text-sm text-slate-500">Separate from Pomodoro.</p><div className="mt-5 grid gap-3 sm:grid-cols-3">{([['focus', 'Focus minutes', s.focus, 180], ['break', 'Break minutes', s.break, 60], ['rounds', 'Rounds', s.rounds, 20]] as const).map(([key, label, value, max]) => <label key={key} className="text-xs text-slate-500">{label}<input type="number" min="1" max={max} value={value} onChange={e => update(key, Math.max(1, Number(e.target.value) || 1))} className="mt-1 w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" /></label>)}</div><div className="mt-4 flex flex-wrap gap-2">{([{ focus: 25, break: 5, rounds: 4 }, { focus: 50, break: 10, rounds: 3 }, { focus: 90, break: 20, rounds: 2 }]).map(p => <button key={`${p.focus}-${p.break}-${p.rounds}`} onClick={() => s.setPlan(p)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700">{p.focus} / {p.break} × {p.rounds}</button>)}</div><div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-500/30 dark:bg-amber-500/10"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold">Timer sound</p><p className="text-xs text-slate-500">Use the same alarm settings as Pomodoro.</p></div><button type="button" onClick={() => setSoundEnabled(!soundEnabled)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium dark:border-slate-700">{soundEnabled ? <Volume2 className="h-4 w-4 text-amber-500" /> : <VolumeX className="h-4 w-4 text-slate-400" />}{soundEnabled ? 'Sound On' : 'Muted'}</button></div><div className="mt-3 flex flex-wrap items-center gap-2"><select value={soundStyle} onChange={e => setSoundStyle(e.target.value as 'bell' | 'chime' | 'pulse')} disabled={!soundEnabled} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"><option value="bell">Bell</option><option value="chime">Chime</option><option value="pulse">Pulse</option></select><input aria-label="Session planner volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={e => setVolume(Number(e.target.value))} disabled={!soundEnabled} className="w-28 accent-amber-500" /><button type="button" onClick={() => playTimerSound(soundStyle, volume)} disabled={!soundEnabled} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium disabled:opacity-40 dark:border-slate-700">Test Sound</button></div></div><button onClick={() => { s.start(); setTimer(true); }} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm text-white"><Play className="h-4 w-4" /> Start Planner</button></div>;
}
