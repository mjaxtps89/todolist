import { useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import { usePomodoroStore } from '../store/usePomodoroStore';
import { playTimerSound, requestNotificationPermission, type SoundStyle } from '../lib/sound';

function formatMS(totalSeconds: number): string {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function PomodoroView() {
  const { pomodoro, sessions } = useStudyStore();
  const {
    mode,
    secondsLeft,
    running,
    label,
    soundEnabled,
    soundStyle,
    volume,
    desktopNotify,
    setMode,
    setRunning,
    setSecondsLeft,
    setLabel,
    setSoundEnabled,
    setSoundStyle,
    setVolume,
    setDesktopNotify,
  } = usePomodoroStore();

  const [focusFullscreen, setFocusFullscreen] = useState(false);
  const [focusDark, setFocusDark] = useState(true);
  const [planner, setPlanner] = useState({ focus: 25, break: 5, rounds: 4 });
  const [plannerActive, setPlannerActive] = useState(false);
  const [plannerRound, setPlannerRound] = useState(1);

  const applyPlanner = () => {
    const focus = Math.max(1, Math.min(180, planner.focus));
    const rest = Math.max(1, Math.min(60, planner.break));
    setPlanner({ ...planner, focus, break: rest });
    setRunning(false);
    setMode('focus');
    setSecondsLeft(focus * 60);
    setPlannerActive(true);
    setPlannerRound(1);
  };

  const toggleFocusMode = () => {
    setFocusFullscreen((prev) => {
      const next = !prev;
      if (next && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      return next;
    });
  };

  const totalSeconds =
    mode === 'focus'
      ? pomodoro.focusMin * 60
      : mode === 'short'
        ? pomodoro.shortBreakMin * 60
        : pomodoro.longBreakMin * 60;

  const switchMode = (next: 'focus' | 'short' | 'long') => {
    setRunning(false);
    setMode(next);
    setSecondsLeft(
      next === 'focus'
        ? pomodoro.focusMin * 60
        : next === 'short'
          ? pomodoro.shortBreakMin * 60
          : pomodoro.longBreakMin * 60,
    );
  };

  const toggleDesktopNotifications = async () => {
    if (desktopNotify) {
      setDesktopNotify(false);
      return;
    }
    const perm = await requestNotificationPermission();
    setDesktopNotify(perm === 'granted');
  };

  const progress = Math.min(100, Math.round(((totalSeconds - secondsLeft) / Math.max(1, totalSeconds)) * 100));

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950">
          {([
            ['focus', 'Focus'],
            ['short', 'Short Break'],
            ['long', 'Long Break'],
          ] as const).map(([key, text]) => (
            <button
              key={key}
              onClick={() => switchMode(key)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                mode === key
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {text}
            </button>
          ))}
        </div>

        <div className="mx-auto mb-4 max-w-xs">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="What are you focusing on?"
            className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-1.5 text-center text-sm outline-none focus:border-blue-500 dark:border-slate-700"
          />
        </div>

        <div className="tabular-nums my-6 text-7xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {formatMS(secondsLeft)}
        </div>

        <div className="mx-auto mb-6 h-1.5 w-64 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full bg-blue-500 transition-all" style={{ width: `${progress}%` }} />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setRunning(!running)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-600"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? 'Pause' : 'Start Focus'}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setSecondsLeft(totalSeconds);
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
          <button
            onClick={toggleFocusMode}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <Maximize2 className="h-4 w-4" /> Focus Mode
          </button>
        </div>

        {focusFullscreen && (
          <div
            className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 transition-colors ${
              focusDark ? 'bg-[#070B14] text-white' : 'bg-slate-50 text-slate-900'
            }`}
          >
            <div className="absolute right-6 top-6 flex items-center gap-2">
              <button
                onClick={() => setFocusDark((d) => !d)}
                aria-label="Toggle focus mode theme"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium backdrop-blur transition ${
                  focusDark
                    ? 'border-white/15 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {focusDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                {focusDark ? 'Light' : 'Dark'}
              </button>
              <button
                onClick={toggleFocusMode}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium backdrop-blur transition ${
                  focusDark
                    ? 'border-white/15 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Minimize2 className="h-3.5 w-3.5" /> Exit Focus Mode
              </button>
            </div>

            <div className="tabular-nums text-[22vw] font-semibold leading-none tracking-tight sm:text-[14rem]">
              {formatMS(secondsLeft)}
            </div>

            <div className="mt-10 flex items-center gap-3">
              <button
                onClick={() => setRunning(!running)}
                className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium backdrop-blur transition ${
                  focusDark
                    ? 'bg-white/10 text-white hover:bg-white/20'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {running ? 'Pause' : 'Resume'}
              </button>
            </div>
          </div>
        )}

        {/* Sound & Notification Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 border-t border-slate-100 pt-5 text-xs dark:border-slate-800">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-blue-500" /> : <VolumeX className="h-3.5 w-3.5 text-slate-400" />}
            {soundEnabled ? 'Sound On' : 'Muted'}
          </button>

          <select
            value={soundStyle}
            onChange={(e) => setSoundStyle(e.target.value as SoundStyle)}
            disabled={!soundEnabled}
            className="rounded-md border border-slate-200 bg-transparent px-2.5 py-1.5 font-medium text-slate-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
          >
            <option value="chime">Chime</option>
            <option value="bell">Soft Bell</option>
            <option value="pulse">Digital Pulse</option>
          </select>

          <input
            type="range"
            min={0.05}
            max={0.6}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            disabled={!soundEnabled}
            aria-label="Notification volume"
            className="w-20 accent-blue-500 disabled:opacity-50"
          />

          <button
            onClick={() => playTimerSound(soundStyle, volume)}
            disabled={!soundEnabled}
            className="rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Test Sound
          </button>

          <button
            onClick={toggleDesktopNotifications}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium ${
              desktopNotify
                ? 'border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {desktopNotify ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
            {desktopNotify ? 'Desktop Alerts On' : 'Desktop Alerts Off'}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Session Planner</h3>
            <p className="mt-1 text-xs text-slate-500">Plan repeating focus and break sessions.</p>
          </div>
          <div className="flex gap-2">
            {([{ focus: 25, rest: 5, rounds: 4 }, { focus: 50, rest: 10, rounds: 3 }, { focus: 90, rest: 20, rounds: 2 }]).map((preset) => (
              <button key={`${preset.focus}-${preset.rest}-${preset.rounds}`} type="button" onClick={() => setPlanner({ focus: preset.focus, break: preset.rest, rounds: preset.rounds })} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">{preset.focus}/{preset.rest} × {preset.rounds}</button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {([['focus', 'Focus (min)', planner.focus, 180], ['break', 'Break (min)', planner.break, 60], ['rounds', 'Rounds', planner.rounds, 20]] as const).map(([key, labelText, value, max]) => (
            <label key={key} className="text-xs text-slate-500">{labelText}<input type="number" min="1" max={max} value={value} onChange={(e) => setPlanner((p) => ({ ...p, [key]: Math.max(1, Number(e.target.value) || 1) }))} className="mt-1 w-full rounded-lg border border-slate-200 bg-transparent px-2 py-2 text-sm text-slate-900 dark:border-slate-700 dark:text-white" /></label>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">{plannerActive ? `Round ${plannerRound} of ${planner.rounds}` : 'Choose a preset or customize your plan'}</span>
          <button type="button" onClick={applyPlanner} className="rounded-lg bg-blue-500 px-4 py-2 text-xs font-medium text-white hover:bg-blue-600">Start Planner</button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 text-sm font-semibold">Recent Focus Sessions</h3>
        {sessions.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-400">No completed sessions yet.</p>
        ) : (
          <div className="space-y-2">
            {sessions.slice(0, 6).map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm dark:border-slate-800"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>{s.title}</span>
                </div>
                <span className="tabular-nums text-xs text-slate-500">{s.durationMin} min</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
