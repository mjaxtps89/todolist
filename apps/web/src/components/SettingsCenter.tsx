import { useEffect, useState } from 'react';
import { Accessibility, Check, Palette, RotateCcw, Sliders } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import { usePomodoroStore } from '../store/usePomodoroStore';

type SettingsTab = 'appearance' | 'study' | 'accessibility';

const STORAGE_KEY = 'studyos-settings-center';

const ACCENT_COLORS = [
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Indigo', value: '#6366F1' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Violet', value: '#8B5CF6' },
  { name: 'Amber', value: '#F59E0B' },
  { name: 'Rose', value: '#F43F5E' },
];

interface PublicSettings {
  themeMode: 'light' | 'dark' | 'system';
  accentColor: string;
  fontSize: 'small' | 'medium' | 'large';
  reduceMotion: boolean;
  highContrast: boolean;
  fontScaling: number;
}

const DEFAULT_SETTINGS: PublicSettings = {
  themeMode: 'light',
  accentColor: '#3B82F6',
  fontSize: 'medium',
  reduceMotion: false,
  highContrast: false,
  fontScaling: 1,
};

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{label}</p>
        {description && <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
          checked ? 'bg-blue-500' : 'bg-slate-200 dark:bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

const TABS: Array<{ id: SettingsTab; label: string; icon: typeof Palette; desc: string }> = [
  { id: 'appearance', label: 'Appearance', icon: Palette, desc: 'Theme, accent color, font size, and dashboard widgets.' },
  { id: 'study', label: 'Study Preferences', icon: Sliders, desc: 'Daily target and default Pomodoro timer lengths.' },
  { id: 'accessibility', label: 'Accessibility', icon: Accessibility, desc: 'Motion, contrast, and text scaling.' },
];

export function SettingsCenter() {
  const store = useStudyStore();
  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');
  const [settings, setSettings] = useState<PublicSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS, themeMode: store.theme };
      return {
        ...DEFAULT_SETTINGS,
        ...(JSON.parse(raw) as Partial<PublicSettings>),
        themeMode: store.theme,
      };
    } catch {
      return { ...DEFAULT_SETTINGS, themeMode: store.theme };
    }
  });
  const [savedNotice, setSavedNotice] = useState(false);

  // Sync themeMode if toggled from the sidebar
  useEffect(() => {
    setSettings((prev) => (prev.themeMode === store.theme ? prev : { ...prev, themeMode: store.theme }));
  }, [store.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }

    const fontMap = { small: '14px', medium: '16px', large: '18px' };
    const basePx = parseInt(fontMap[settings.fontSize], 10);
    document.documentElement.style.fontSize = `${Math.round(basePx * settings.fontScaling)}px`;
    document.documentElement.style.setProperty('--studyos-accent', settings.accentColor);
    document.documentElement.classList.toggle('high-contrast', settings.highContrast);
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
  }, [settings]);

  const flashSaved = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1400);
  };

  const update = (patch: Partial<PublicSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    if (patch.themeMode !== undefined) {
      const prefersDark =
        patch.themeMode === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = patch.themeMode === 'dark' || prefersDark;
      document.documentElement.classList.toggle('dark', isDark);
    }
    flashSaved();
  };

  const resetDefaults = () => {
    setSettings(DEFAULT_SETTINGS);
    store.updatePomodoro({ focusMin: 25, shortBreakMin: 5, longBreakMin: 15, dailyTargetMin: 120 });
    store.setDashboardWidget('showDashboardStreak', true);
    store.setDashboardWidget('showDashboardDeadlines', true);
    store.setDashboardWidget('showDashboardQuickStats', true);
    localStorage.removeItem(STORAGE_KEY);
    flashSaved();
  };

  const activeMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <aside className="w-full shrink-0 lg:w-56">
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 lg:flex-col lg:overflow-visible">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition lg:w-full lg:text-sm ${
                  active
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold tracking-tight">{activeMeta?.label}</h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{activeMeta?.desc}</p>
          </div>
          <div className="flex items-center gap-2">
            {savedNotice && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                <Check className="h-3.5 w-3.5" /> Saved
              </span>
            )}
            <button
              onClick={resetDefaults}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>

        {activeTab === 'appearance' && (
          <div className="space-y-6">
            <div>
              <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">Theme</p>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950">
                {(['light', 'dark', 'system'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => update({ themeMode: mode })}
                    className={`rounded-md px-4 py-1.5 text-xs font-medium capitalize transition ${
                      settings.themeMode === mode
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">Accent Color</p>
              <div className="flex flex-wrap gap-2">
                {ACCENT_COLORS.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => update({ accentColor: c.value })}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      settings.accentColor === c.value
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-500/10'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: c.value }} />
                    {c.name}
                  </button>
                ))}
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                  <input
                    type="color"
                    value={settings.accentColor}
                    onChange={(e) => update({ accentColor: e.target.value })}
                    aria-label="Custom accent color"
                    className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span>Custom</span>
                </label>
              </div>
            </div>

            <div className="max-w-xs">
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Font Size</label>
              <select
                value={settings.fontSize}
                onChange={(e) => update({ fontSize: e.target.value as PublicSettings['fontSize'] })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>

            <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2 dark:divide-slate-800 dark:border-slate-800">
              <ToggleRow
                label="Show streak badge"
                description="Display your daily study streak in the top bar"
                checked={store.showDashboardStreak}
                onChange={(v) => {
                  store.setDashboardWidget('showDashboardStreak', v);
                  flashSaved();
                }}
              />
              <ToggleRow
                label="Show upcoming deadlines"
                description="Display deadlines widget on the dashboard"
                checked={store.showDashboardDeadlines}
                onChange={(v) => {
                  store.setDashboardWidget('showDashboardDeadlines', v);
                  flashSaved();
                }}
              />
              <ToggleRow
                label="Show quick stats"
                description="Display today's study time and pending task cards"
                checked={store.showDashboardQuickStats}
                onChange={(v) => {
                  store.setDashboardWidget('showDashboardQuickStats', v);
                  flashSaved();
                }}
              />
            </div>
          </div>
        )}

        {activeTab === 'study' && (
          <div className="grid max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Daily Target (min)</label>
              <input
                type="number"
                min={15}
                max={720}
                value={store.pomodoro.dailyTargetMin}
                onChange={(e) => {
                  store.updatePomodoro({ dailyTargetMin: Number(e.target.value) });
                  flashSaved();
                }}
                className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Pomodoro Focus (min)</label>
              <input
                type="number"
                min={5}
                max={120}
                value={store.pomodoro.focusMin}
                onChange={(e) => {
                  const val = Math.max(5, Math.min(120, Number(e.target.value) || 25));
                  store.updatePomodoro({ focusMin: val });
                  if (!usePomodoroStore.getState().running && usePomodoroStore.getState().mode === 'focus') {
                    usePomodoroStore.getState().setSecondsLeft(val * 60);
                  }
                  flashSaved();
                }}
                className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Short Break (min)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={store.pomodoro.shortBreakMin}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(30, Number(e.target.value) || 5));
                  store.updatePomodoro({ shortBreakMin: val });
                  if (!usePomodoroStore.getState().running && usePomodoroStore.getState().mode === 'short') {
                    usePomodoroStore.getState().setSecondsLeft(val * 60);
                  }
                  flashSaved();
                }}
                className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Long Break (min)</label>
              <input
                type="number"
                min={5}
                max={60}
                value={store.pomodoro.longBreakMin}
                onChange={(e) => {
                  const val = Math.max(5, Math.min(60, Number(e.target.value) || 15));
                  store.updatePomodoro({ longBreakMin: val });
                  if (!usePomodoroStore.getState().running && usePomodoroStore.getState().mode === 'long') {
                    usePomodoroStore.getState().setSecondsLeft(val * 60);
                  }
                  flashSaved();
                }}
                className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>
          </div>
        )}

        {activeTab === 'accessibility' && (
          <div className="space-y-4">
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              <ToggleRow
                label="Reduce motion"
                description="Minimize animations and transitions across the app"
                checked={settings.reduceMotion}
                onChange={(v) => update({ reduceMotion: v })}
              />
              <ToggleRow
                label="High contrast mode"
                description="Increase text and border contrast for readability"
                checked={settings.highContrast}
                onChange={(v) => update({ highContrast: v })}
              />
            </div>
            <div className="max-w-xs border-t border-slate-100 pt-4 dark:border-slate-800">
              <label className="mb-1 flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>Font Scaling</span>
                <span className="tabular-nums">{Math.round(settings.fontScaling * 100)}%</span>
              </label>
              <input
                type="range"
                min={0.85}
                max={1.25}
                step={0.05}
                value={settings.fontScaling}
                onChange={(e) => update({ fontScaling: Number(e.target.value) })}
                className="w-full accent-blue-500"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
