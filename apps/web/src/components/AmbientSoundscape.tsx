import { useState } from 'react';
import { Bird, Flame, Guitar, Music2, Piano, Waves, Wind, CloudRain, Droplets, Volume2, VolumeX } from 'lucide-react';
import { ambientAudio, type AmbientSoundId } from '../lib/ambientAudio';

const sounds: Array<{ id: AmbientSoundId; label: string; icon: typeof Bird }> = [
  { id: 'rain', label: 'Rain', icon: CloudRain }, { id: 'water', label: 'Water', icon: Droplets },
  { id: 'fire', label: 'Fireplace', icon: Flame }, { id: 'birds', label: 'Birds', icon: Bird },
  { id: 'waves', label: 'Waves', icon: Waves }, { id: 'wind', label: 'Wind', icon: Wind },
  { id: 'guitar', label: 'Guitar', icon: Guitar }, { id: 'piano', label: 'Piano', icon: Piano },
  { id: 'music-box', label: 'Music box', icon: Music2 },
];

export function AmbientSoundscape() {
  const [active, setActive] = useState<AmbientSoundId | null>(() => ambientAudio.getActiveSound());
  const [volumes, setVolumes] = useState<Record<string, number>>({});
  const [muted, setMuted] = useState(() => ambientAudio.isMuted());
  const toggle = (id: AmbientSoundId) => {
    const isOn = active === id;
    if (isOn) { ambientAudio.stopSound(id); setActive(null); return; }
    const volume = volumes[id] ?? 0.18;
    if (!muted) ambientAudio.setSound(id, true, volume);
    setActive(id);
  };
  const setVolume = (id: AmbientSoundId, volume: number) => {
    setVolumes((v) => ({ ...v, [id]: volume }));
    if (active === id) ambientAudio.setSound(id, true, volume);
  };
  const toggleMute = () => {
    if (muted) {
      ambientAudio.setMuted(false);
      if (active) ambientAudio.setSound(active, true, volumes[active] ?? 0.18);
    } else {
      ambientAudio.setMuted(true);
    }
    setMuted((value) => !value);
  };
  return <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
    <div className="mb-3 flex items-center justify-between gap-3"><div className="flex items-center gap-2"><Volume2 className="h-4 w-4 text-blue-500" /><div><h3 className="text-sm font-semibold">Relaxing sounds</h3><p className="text-xs text-slate-500">Choose a sound to study with. Musical patterns keep changing.</p></div></div><button type="button" onClick={toggleMute} aria-label={muted ? 'Unmute all sounds' : 'Mute all sounds'} title={muted ? 'Unmute all sounds' : 'Mute all sounds'} className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium ${muted ? 'border-rose-300 bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300' : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'}`}>{muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}{muted ? 'Unmute' : 'Mute'}</button></div>
    <div className="flex flex-wrap gap-2">{sounds.map(({ id, label, icon: Icon }) => <div key={id} className="flex items-center gap-1">
      <button type="button" onClick={() => toggle(id)} aria-label={`${active === id ? 'Stop' : 'Play'} ${label}`} title={label} className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs transition ${active === id ? 'border-blue-400 bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300' : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'}`}><Icon className="h-4 w-4" />{label}</button>
      {active === id && <input type="range" min="0" max="0.5" step="0.01" value={volumes[id] ?? 0.18} onChange={(e) => setVolume(id, Number(e.target.value))} aria-label={`${label} volume`} className="w-16 accent-blue-500" />}
    </div>)}</div>
  </div>;
}
