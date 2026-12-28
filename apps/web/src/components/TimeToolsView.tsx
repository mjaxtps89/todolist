import { useEffect, useState } from 'react';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import { playTimerAlarm, unlockAudio } from '../lib/sound';
import { useTimerStore } from '../store/useTimerStore';

function formatMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const tenths = Math.floor((ms % 1000) / 100);
  const hh = hrs > 0 ? `${String(hrs).padStart(2, '0')}:` : '';
  return `${hh}${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function StopwatchView() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  useEffect(() => {
    if (!running) return;
    const start = Date.now() - elapsedMs;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 100);
    return () => window.clearInterval(id);
  }, [running]);

  const handleLap = () => {
    setLaps((prev) => [elapsedMs, ...prev]);
  };

  const handleReset = () => {
    setRunning(false);
    setElapsedMs(0);
    setLaps([]);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs font-medium uppercase tracking-wider text-blue-500">Stopwatch</p>
        <div className="tabular-nums my-6 text-6xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-7xl">
          {formatMs(elapsedMs)}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => {
              unlockAudio();
              setRunning((r) => {
                if (r) playTimerAlarm('bell', 0.25);
                return !r;
              });
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-600"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? 'Pause' : 'Start'}
          </button>
          <button
            onClick={handleLap}
            disabled={!running && elapsedMs === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <Flag className="h-4 w-4" />
            Lap
          </button>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      {laps.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-semibold">Recorded Laps</h3>
          <div className="space-y-1.5">
            {laps.map((lap, idx) => (
              <div
                key={`${lap}-${idx}`}
                className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm dark:border-slate-800"
              >
                <span className="text-slate-500">Lap {laps.length - idx}</span>
                <span className="tabular-nums font-medium">{formatMs(lap)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function CountdownTimerView() {
  const { minutes, secondsLeft, running, setPreset, toggleRunning, reset } = useTimerStore();
  const [customMinutes, setCustomMinutes] = useState(String(minutes));

  const applyPreset = (mins: number) => {
    setPreset(mins);
    setCustomMinutes(String(mins));
  };

  const applyCustom = () => {
    const mins = Math.min(1440, Math.max(1, Number(customMinutes) || 1));
    applyPreset(mins);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs font-medium uppercase tracking-wider text-blue-500">Countdown Timer</p>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {[5, 10, 15, 30, 45, 60].map((m) => (
          <button
            key={m}
            onClick={() => applyPreset(m)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              minutes === m && !running
                ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {m} min
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-2">
        <label htmlFor="custom-timer-minutes" className="text-xs text-slate-500">Custom minutes</label>
        <input id="custom-timer-minutes" type="number" min="1" max="1440" value={customMinutes} onChange={(e) => setCustomMinutes(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') applyCustom(); }} className="w-20 rounded-lg border border-slate-200 bg-transparent px-2 py-1.5 text-center text-sm dark:border-slate-700" />
        <button type="button" onClick={applyCustom} disabled={running} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-40 dark:bg-slate-800 dark:text-slate-200">Set</button>
      </div>

      <div className="tabular-nums my-8 text-7xl font-semibold tracking-tight text-slate-900 dark:text-white">
        {mins}:{secs}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => {
            unlockAudio();
            toggleRunning();
          }}
          disabled={secondsLeft === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-40"
        >
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {running ? 'Pause' : 'Start Timer'}
        </button>
        <button
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>
    </div>
  );
}
