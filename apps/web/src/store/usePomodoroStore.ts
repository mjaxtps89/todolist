import { create } from 'zustand';
import { useStudyStore } from './useStudyStore';
import type { SoundStyle } from '../lib/sound';

export type PomodoroMode = 'focus' | 'short' | 'long';

export function getModeSeconds(mode: PomodoroMode): number {
  const { pomodoro } = useStudyStore.getState();
  if (mode === 'focus') return pomodoro.focusMin * 60;
  if (mode === 'short') return pomodoro.shortBreakMin * 60;
  return pomodoro.longBreakMin * 60;
}

interface PomodoroState {
  mode: PomodoroMode;
  secondsLeft: number;
  running: boolean;
  label: string;
  soundEnabled: boolean;
  soundStyle: SoundStyle;
  volume: number;
  desktopNotify: boolean;
  setMode: (mode: PomodoroMode) => void;
  setRunning: (running: boolean) => void;
  toggleRunning: () => void;
  reset: () => void;
  setSecondsLeft: (seconds: number) => void;
  tick: () => boolean; // returns true when timer hits 0
  setLabel: (label: string) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSoundStyle: (style: SoundStyle) => void;
  setVolume: (volume: number) => void;
  setDesktopNotify: (enabled: boolean) => void;
}

export const usePomodoroStore = create<PomodoroState>()((set, get) => ({
  mode: 'focus',
  secondsLeft: getModeSeconds('focus'),
  running: false,
  label: 'Deep study session',
  soundEnabled: true,
  soundStyle: 'chime',
  volume: 0.25,
  desktopNotify: false,

  setMode: (mode) =>
    set({
      running: false,
      mode,
      secondsLeft: getModeSeconds(mode),
    }),

  setRunning: (running) => set({ running }),
  toggleRunning: () => set((s) => ({ running: !s.running })),
  reset: () => set((s) => ({ running: false, secondsLeft: getModeSeconds(s.mode) })),
  setSecondsLeft: (secondsLeft) => set({ secondsLeft }),

  tick: () => {
    const { secondsLeft } = get();
    if (secondsLeft <= 1) {
      set({ running: false, secondsLeft: 0 });
      return true;
    }
    set({ secondsLeft: secondsLeft - 1 });
    return false;
  },

  setLabel: (label) => set({ label }),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  setSoundStyle: (soundStyle) => set({ soundStyle }),
  setVolume: (volume) => set({ volume }),
  setDesktopNotify: (desktopNotify) => set({ desktopNotify }),
}));
