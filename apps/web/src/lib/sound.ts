export type SoundStyle = 'bell' | 'chime' | 'pulse';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine',
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), ctx.currentTime + startOffset + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.05);
}

export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

export function playTimerSound(style: SoundStyle = 'bell', volume = 0.25): void {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;

  if (style === 'bell') {
    playTone(ctx, 523.25, 0, 0.9, volume, 'sine'); // C5
    playTone(ctx, 1046.5, 0, 0.5, volume * 0.35, 'sine'); // C6 harmonic
  } else if (style === 'chime') {
    playTone(ctx, 523.25, 0, 0.45, volume, 'sine'); // C5
    playTone(ctx, 659.25, 0.16, 0.45, volume, 'sine'); // E5
    playTone(ctx, 783.99, 0.32, 0.7, volume, 'sine'); // G5
  } else {
    playTone(ctx, 660, 0, 0.14, volume * 0.8, 'triangle');
    playTone(ctx, 660, 0.22, 0.14, volume * 0.8, 'triangle');
    playTone(ctx, 880, 0.44, 0.3, volume, 'triangle');
  }
}

export function playTimerAlarm(style: SoundStyle = 'bell', volume = 0.25, seconds = 5): void {
  for (let second = 0; second < seconds; second += 1) {
    window.setTimeout(() => playTimerSound(style, volume), second * 1000);
  }
}

export function playTickSound(volume = 0.25): void {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;

  // Crisp, satisfying double-tone completion tick
  playTone(ctx, 880, 0, 0.06, volume * 0.7, 'sine');
  playTone(ctx, 1318.5, 0.055, 0.14, volume * 0.9, 'sine');
}

export function sendTimerNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification(title, { body });
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'denied';
  if (Notification.permission === 'granted') return 'granted';
  return Notification.requestPermission();
}
