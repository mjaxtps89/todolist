import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStudyStore } from '../store/useStudyStore';
import { useT } from '../lib/i18n';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export function AnalyticsView() {
  const { sessions, tasks, theme } = useStudyStore();
  const t = useT();
  const isDark = theme === 'dark';
  const totalMin = sessions.reduce((sum, s) => sum + s.durationMin, 0);
  const doneTasks = tasks.filter((t) => t.status === 'done').length;

  const weeklyData = WEEK_DAYS.map((day) => ({ day, minutes: 0 }));
  sessions.forEach((s) => {
    const jsDay = new Date(s.createdAt).getDay(); // 0 = Sun, 1 = Mon, ...
    const idx = jsDay === 0 ? 6 : jsDay - 1;
    const entry = weeklyData[idx];
    if (entry) {
      entry.minutes += s.durationMin;
    }
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">{t.analytics.loggedStudyTime}</p>
          <p className="tabular-nums mt-1 text-2xl font-semibold">
            {totalMin} {t.analytics.minutes}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">{t.analytics.completedTasks}</p>
          <p className="tabular-nums mt-1 text-2xl font-semibold">
            {doneTasks} / {tasks.length}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-4 text-sm font-semibold">{t.analytics.weeklyStudyMinutes}</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isDark ? '#1E293B' : '#E2E8F0'}
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: isDark ? '#94A3B8' : '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: isDark ? '#94A3B8' : '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{
                  fill: isDark ? 'rgba(59, 130, 246, 0.12)' : 'rgba(59, 130, 246, 0.08)',
                  radius: 6,
                }}
                contentStyle={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  border: `1px solid ${isDark ? '#1E293B' : '#E2E8F0'}`,
                  borderRadius: '10px',
                  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
                  fontSize: '12px',
                  color: isDark ? '#F1F5F9' : '#0F172A',
                }}
                labelStyle={{
                  fontWeight: 600,
                  marginBottom: '2px',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                }}
                itemStyle={{
                  color: '#3B82F6',
                }}
                formatter={(value: number) => [`${value} ${t.analytics.minutes}`, t.analytics.loggedStudyTime]}
              />
              <Bar dataKey="minutes" fill="#3B82F6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
