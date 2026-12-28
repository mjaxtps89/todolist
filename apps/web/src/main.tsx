import React from 'react';
import { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Analytics } from '@vercel/analytics/react';
import App from './App';
import './styles/globals.css';

function OfflineNotice() {
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!offline) return null;
  return (
    <div className="fixed inset-x-0 bottom-4 z-50 mx-auto w-fit max-w-[calc(100%-2rem)] rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-800 shadow-lg dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
      Offline mode · Your local study data is still available
    </div>
  );
}

// Apply saved accent color & theme immediately on startup
try {
  const raw = localStorage.getItem('studyos-settings-center');
  if (raw) {
    const saved = JSON.parse(raw) as {
      themeMode?: 'light' | 'dark' | 'system';
      accentColor?: string;
      fontSize?: 'small' | 'medium' | 'large';
      fontScaling?: number;
      reduceMotion?: boolean;
      highContrast?: boolean;
    };
    if (saved.accentColor) {
      document.documentElement.style.setProperty('--studyos-accent', saved.accentColor);
    }
    const prefersDark =
      saved.themeMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', saved.themeMode === 'dark' || prefersDark);
    document.documentElement.classList.toggle('reduce-motion', Boolean(saved.reduceMotion));
    document.documentElement.classList.toggle('high-contrast', Boolean(saved.highContrast));
    if (saved.fontSize) {
      const fontMap = { small: 14, medium: 16, large: 18 };
      const basePx = fontMap[saved.fontSize] ?? 16;
      document.documentElement.style.fontSize = `${Math.round(basePx * (saved.fontScaling ?? 1))}px`;
    }
  }
} catch {
  // Ignore invalid stored settings
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <OfflineNotice />
      <Analytics />
    </QueryClientProvider>
  </React.StrictMode>,
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
