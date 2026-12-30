import React, { useMemo } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Flame,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import {
  calculateDailyActivity,
  calculateMonthlyStudyHours,
  calculateStudyConsistency,
  calculateWeeklyActivity,
} from '../utils/calculations';
import { formatHours } from '../utils/dateUtils';

export default function Progress() {
  const { tasks, studySessions, subjectStats, dashboardStats, settings } = useApp();
  const isDark = settings.theme === 'dark';

  const weeklyData = useMemo(() => calculateWeeklyActivity(studySessions), [studySessions]);
  const monthlyData = useMemo(() => calculateMonthlyStudyHours(studySessions, 6), [studySessions]);
  const dailyData = useMemo(() => calculateDailyActivity(studySessions, tasks, 14), [studySessions, tasks]);
  const consistency = useMemo(() => calculateStudyConsistency(studySessions), [studySessions]);

  const taskBreakdown = useMemo(() => {
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    return [
      { name: 'Completed', value: completed, color: '#10b981' },
      { name: 'In Progress', value: inProgress, color: '#3b82f6' },
      { name: 'Pending', value: pending, color: '#94a3b8' },
    ].filter((d) => d.value > 0);
  }, [tasks]);

  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
    color: isDark ? '#f8fafc' : '#0f172a',
    fontSize: '12px',
  };

  const hasMonthlyData = monthlyData.some((m) => m.hours > 0);
  const hasWeeklyData = weeklyData.some((d) => d.hours > 0);
  const hasDailyData = dailyData.some((d) => d.hours > 0 || d.tasks > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Progress & Analytics
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Every chart and statistic below is dynamically calculated from your real tasks and study sessions.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={TrendingUp}
          label="Overall Completion"
          value={`${dashboardStats.completionPercentage}%`}
          sublabel={`${dashboardStats.completedTasks} of ${dashboardStats.totalTasks} assignments`}
          tone="indigo"
        />
        <StatCard
          icon={Clock}
          label="Weekly Study Hours"
          value={formatHours(consistency.weeklyHours)}
          sublabel="Logged this week (Mon–Sun)"
          tone="blue"
        />
        <StatCard
          icon={Flame}
          label="Study Streak"
          value={`${consistency.currentStreak}d`}
          sublabel={`${consistency.activeDaysLast30}/30 active days`}
          tone="amber"
        />
        <StatCard
          icon={Award}
          label="Study Consistency"
          value={`${consistency.consistencyPercent}%`}
          sublabel="Last 30-day activity score"
          tone="emerald"
        />
      </div>

      {/* Row 1: Overall Task Breakdown + Weekly Study Hours */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-5 card p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Assignment Status Breakdown
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Completed, in-progress, and pending tasks
            </p>
          </div>

          {taskBreakdown.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No tasks tracked yet"
              description="Add tasks to see your assignment completion ratio visualized here."
            />
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="h-[220px] w-full sm:w-[220px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={taskBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {taskBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3 flex-1 w-full">
                {taskBreakdown.map((item) => {
                  const pct =
                    dashboardStats.totalTasks > 0
                      ? Math.round((item.value / dashboardStats.totalTasks) * 100)
                      : 0;
                  return (
                    <div key={item.name} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {item.value}{' '}
                        <span className="text-xs font-medium text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        <section className="xl:col-span-7 card p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Weekly Study Hours
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Completed vs planned hours across Monday–Sunday
            </p>
          </div>

          {!hasWeeklyData ? (
            <EmptyState
              icon={BarChart3}
              title="No sessions this week"
              description="Schedule and complete study sessions in the Planner to populate this chart."
            />
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#1e293b' : '#e2e8f0'} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} unit="h" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v, n) => [`${v}h`, n === 'completed' ? 'Completed' : 'Planned']} />
                  <Bar dataKey="completed" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="planned" fill="#818cf8" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Row 2: Monthly Study Hours + Daily Activity Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-6 card p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Monthly Study Hours
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Total study hours logged over the past 6 months
            </p>
          </div>

          {!hasMonthlyData ? (
            <EmptyState
              icon={Clock}
              title="No monthly history yet"
              description="As you complete study sessions over time, your monthly trends will appear here."
            />
          ) : (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#1e293b' : '#e2e8f0'} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} unit="h" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}h`, 'Total Hours']} />
                  <Bar dataKey="completed" fill="#7c3aed" radius={[8, 8, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="xl:col-span-6 card p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Daily Activity (Last 14 Days)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Daily completed study hours showing consistency over two weeks
            </p>
          </div>

          {!hasDailyData ? (
            <EmptyState
              icon={Activity}
              title="No recent daily activity"
              description="Complete a study session or task to start graphing your daily momentum."
            />
          ) : (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dailyHoursGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#1e293b' : '#e2e8f0'} />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                  />
                  <YAxis axisLine={false} tickLine={false} unit="h" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}h`, 'Completed Hours']} />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#dailyHoursGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Row 3: Subject-wise Progress Comparison */}
      <section className="card p-5 sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Subject-wise Progress
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Progress percentage, completed assignments, and study hours per subject
          </p>
        </div>

        {subjectStats.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No subjects to analyze"
            description="Create subjects and link tasks or sessions to compare progress across your courses."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={subjectStats}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={isDark ? '#1e293b' : '#e2e8f0'} />
                  <XAxis type="number" domain={[0, 100]} unit="%" axisLine={false} tickLine={false} tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={125}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#cbd5e1' : '#334155', fontSize: 11, fontWeight: 600 }}
                    tickFormatter={(val) => (val.length > 18 ? `${val.slice(0, 16)}…` : val)}
                  />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, 'Progress']} />
                  <Bar dataKey="progress" radius={[0, 6, 6, 0]} maxBarSize={24}>
                    {subjectStats.map((s) => (
                      <Cell key={s.id} fill={s.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="lg:col-span-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-3">Subject</th>
                    <th className="py-2.5 px-2 text-center">Tasks</th>
                    <th className="py-2.5 px-2 text-center">Hours</th>
                    <th className="py-2.5 pl-2 text-right">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {subjectStats.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: s.color }}
                          />
                          <span className="font-semibold text-slate-800 dark:text-slate-100 truncate max-w-[180px]">
                            {s.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-center text-slate-600 dark:text-slate-300">
                        {s.completedTasks}/{s.totalTasks}
                      </td>
                      <td className="py-3 px-2 text-center text-slate-600 dark:text-slate-300">
                        {formatHours(s.studyHours)} / {formatHours(s.targetHours)}
                      </td>
                      <td className="py-3 pl-2 text-right font-bold" style={{ color: s.color }}>
                        {s.progress}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
