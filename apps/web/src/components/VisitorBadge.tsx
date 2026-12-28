import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';

const SESSION_KEY = 'studyos-visitor-counted';

export function VisitorBadge() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const alreadyCounted = (() => {
      try {
        return sessionStorage.getItem(SESSION_KEY) === '1';
      } catch {
        return false;
      }
    })();

    fetch('/api/visitors', {
      method: alreadyCounted ? 'GET' : 'POST',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload) return;
        const value = payload?.data?.count ?? payload?.count;
        if (typeof value === 'number') {
          setCount(value);
          if (!alreadyCounted) {
            try {
              sessionStorage.setItem(SESSION_KEY, '1');
            } catch {
              // ignore storage errors
            }
          }
        }
      })
      .catch(() => {
        // Hide badge when backend/DB is unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  if (count === null) return null;

  return (
    <span
      title="Total visitors"
      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 sm:px-2.5"
    >
      <Users className="h-3.5 w-3.5 shrink-0" />
      <span className="tabular-nums">{count.toLocaleString()}</span>
    </span>
  );
}
