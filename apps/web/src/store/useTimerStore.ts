import { create } from 'zustand';

interface TimerState {
  minutes: number;
  secondsLeft: number;
  running: boolean;
  setPreset: (mins: number) => void;
  toggleRunning: () => void;
  reset: () => void;
  tick: () => boolean; // returns true when timer hits 0
}

export const useTimerStore = create<TimerState>()((set, get) => ({
  minutes: 10,
  secondsLeft: 10 * 60,
  running: false,

  setPreset: (mins) => set({ minutes: mins, secondsLeft: mins * 60, running: false }),
  toggleRunning: () => set((s) => ({ running: s.secondsLeft > 0 ? !s.running : false })),
  reset: () => set((s) => ({ running: false, secondsLeft: s.minutes * 60 })),
  tick: () => {
    const { secondsLeft, running } = get();
    if (!running) return false;
    if (secondsLeft <= 1) {
      set({ secondsLeft: 0, running: false });
      return true;
    }
    set({ secondsLeft: secondsLeft - 1 });
    return false;
  },
}));
