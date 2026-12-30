import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  ListChecks,
  ListTodo,
  Plus,
  StickyNote,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import TaskFormModal from '../components/TaskFormModal';
import SubjectFormModal from '../components/SubjectFormModal';
import SessionFormModal from '../components/SessionFormModal';
import NoteFormModal from '../components/NoteFormModal';
import {
  calculateStudyConsistency,
  calculateWeeklyActivity,
} from '../utils/calculations';
import {
  formatHours,
  formatReadableDate,
  getRelativeDayLabel,
  getTodayISO,
  isOverdue,
} from '../utils/dateUtils';

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    tasks,
    studySessions,
    subjectMap,
    dashboardStats,
    subjectStats,
    settings,
    toggleTaskStatus,
  } = useApp();

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);

  const today = getTodayISO();

  const todaysTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.dueDate === today)
        .sort((a, b) => {
          if (a.status === 'Completed' && b.status !== 'Completed') return 1;
          if (a.status !== 'Completed' && b.status === 'Completed') return -1;
          const rank = { High: 0, Medium: 1, Low: 2 };
          return (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1);
        }),
    [tasks, today]
  );

  const upcomingDeadlines = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== 'Completed' && t.dueDate && t.dueDate >= today)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 6),
    [tasks, today]
  );

  const weeklyActivity = useMemo(
    () => calculateWeeklyActivity(studySessions),
    [studySessions]
  );

  const consistency = useMemo(
    () => calculateStudyConsistency(studySessions),
    [studySessions]
  );

  const isDark = settings.theme === 'dark';
  const hasWeeklyHours = weeklyActivity.some((d) => d.hours > 0);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f1329] via-[#1e2557] to-[#3b2f8c] p-6 sm:p-8 text-white shadow-lg">
        <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-purple-500/20 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-indigo-100">
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              {consistency.currentStreak > 0
                ? `${consistency.currentStreak}-day study streak active`
                : 'Start your study streak today'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back{settings.profile.name ? `, ${settings.profile.name.split(' ')[0]}` : ''}! Ready to achieve your study goals?
            </h1>
            <p className="text-sm sm:text-base text-indigo-100/85">
              You have{' '}
              <span className="font-bold text-white">
                {todaysTasks.filter((t) => t.status !== 'Completed').length}
              </span>{' '}
              pending task{todaysTasks.filter((t) => t.status !== 'Completed').length === 1 ? '' : 's'}{' '}
              for today and{' '}
              <span className="font-bold text-white">{formatHours(consistency.weeklyHours)}</span>{' '}
              logged this week.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTaskModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-900 font-bold text-sm hover:bg-indigo-50 shadow-sm active:scale-[0.98] transition-all"
            >
              <Plus className="w-4 h-4" />
              Add New Task
            </button>
            <button
              type="button"
              onClick={() => setSessionModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold text-sm active:scale-[0.98] transition-all"
            >
              <CalendarClock className="w-4 h-4" />
              Plan Session
            </button>
          </div>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          icon={ListTodo}
          label="Total Tasks"
          value={dashboardStats.totalTasks}
          sublabel={`${dashboardStats.inProgressTasks} in progress`}
          tone="blue"
          onClick={() => navigate('/tasks')}
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={dashboardStats.completedTasks}
          sublabel="Tasks finished"
          tone="emerald"
          onClick={() => navigate('/tasks?filter=Completed')}
        />
        <StatCard
          icon={ListChecks}
          label="Pending Tasks"
          value={dashboardStats.pendingTasks}
          sublabel={
            dashboardStats.overdueTasks > 0
              ? `${dashboardStats.overdueTasks} overdue`
              : 'All on track'
          }
          tone="amber"
          onClick={() => navigate('/tasks?filter=Pending')}
        />
        <StatCard
          icon={BookOpen}
          label="Total Subjects"
          value={dashboardStats.totalSubjects}
          sublabel="Active courses"
          tone="purple"
          onClick={() => navigate('/subjects')}
        />
        <StatCard
          icon={Clock}
          label="Study Hours"
          value={formatHours(dashboardStats.studyHours)}
          sublabel={`${formatHours(dashboardStats.plannedHours)} total planned`}
          tone="cyan"
          onClick={() => navigate('/planner')}
        />
        <StatCard
          icon={TrendingUp}
          label="Completion"
          value={`${dashboardStats.completionPercentage}%`}
          sublabel="Overall rate"
          tone="indigo"
          onClick={() => navigate('/progress')}
        />
      </div>

      {/* Quick Actions Bar */}
      <section className="card p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Quick Actions</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Jump right into your study workflow
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setTaskModalOpen(true)}
              className="btn-secondary py-2 px-3.5 text-xs sm:text-sm"
            >
              <Plus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Add New Task
            </button>
            <button
              type="button"
              onClick={() => setSubjectModalOpen(true)}
              className="btn-secondary py-2 px-3.5 text-xs sm:text-sm"
            >
              <BookOpen className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              Add Subject
            </button>
            <button
              type="button"
              onClick={() => setNoteModalOpen(true)}
              className="btn-secondary py-2 px-3.5 text-xs sm:text-sm"
            >
              <StickyNote className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Create Note
            </button>
            <button
              type="button"
              onClick={() => setSessionModalOpen(true)}
              className="btn-secondary py-2 px-3.5 text-xs sm:text-sm"
            >
              <CalendarClock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Plan Study Session
            </button>
          </div>
        </div>
      </section>

      {/* Main Grid: Chart + Today's Tasks */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* C. Weekly Study Activity */}
        <section className="xl:col-span-7 card p-5 sm:p-6 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Weekly Study Activity
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Completed vs planned study hours for this week (Mon–Sun)
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/progress')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              Analytics
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {!hasWeeklyHours ? (
            <EmptyState
              icon={Clock}
              title="No sessions this week yet"
              description="Schedule a study session in the Study Planner to see your weekly activity chart come alive."
              actionLabel="Plan Study Session"
              onAction={() => setSessionModalOpen(true)}
            />
          ) : (
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyActivity} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? '#1e293b' : '#e2e8f0'}
                  />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12, fontWeight: 500 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    unit="h"
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: isDark ? 'rgba(99, 102, 241, 0.08)' : 'rgba(99, 102, 241, 0.06)' }}
                    contentStyle={{
                      backgroundColor: isDark ? '#0f172a' : '#ffffff',
                      border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
                      color: isDark ? '#f8fafc' : '#0f172a',
                      fontSize: '12px',
                    }}
                    formatter={(val, name) => [`${val}h`, name === 'completed' ? 'Completed' : 'Planned']}
                  />
                  <Bar
                    dataKey="completed"
                    stackId="a"
                    fill="#4f46e5"
                    radius={[0, 0, 6, 6]}
                    maxBarSize={42}
                  />
                  <Bar
                    dataKey="planned"
                    stackId="a"
                    fill={isDark ? '#4338ca66' : '#c7d2fe'}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="flex items-center justify-center gap-6 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-indigo-600" />
              Completed Hours
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-indigo-200 dark:bg-indigo-700/50" />
              Planned Hours
            </span>
          </div>
        </section>

        {/* A. Today's Tasks */}
        <section className="xl:col-span-5 card p-5 sm:p-6 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Today's Tasks</h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {todaysTasks.filter((t) => t.status === 'Completed').length} of {todaysTasks.length}{' '}
                completed today
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/tasks?filter=Today')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {todaysTasks.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="Clear schedule for today!"
              description="No tasks are due today. Add a task or plan ahead for upcoming deadlines."
              actionLabel="Add Task"
              onAction={() => setTaskModalOpen(true)}
            />
          ) : (
            <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[340px] pr-1">
              {todaysTasks.map((task) => {
                const sub = subjectMap[task.subjectId];
                const done = task.status === 'Completed';
                return (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-500/30 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskStatus(task.id)}
                      className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                        done
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                      }`}
                      aria-label={done ? 'Mark pending' : 'Mark completed'}
                    >
                      {done && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold truncate ${
                          done
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        {sub && (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] font-semibold"
                            style={{ color: sub.color }}
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: sub.color }}
                            />
                            {sub.name}
                          </span>
                        )}
                        <span
                          className={`text-[11px] font-semibold ${
                            task.priority === 'High'
                              ? 'text-rose-600 dark:text-rose-400'
                              : task.priority === 'Medium'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          · {task.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Grid: Upcoming Deadlines + Subject Progress */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* B. Upcoming Deadlines */}
        <section className="xl:col-span-6 card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Upcoming Deadlines
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Assignments, quizzes, and exams coming up soon
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/tasks?filter=Upcoming')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              See all
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <EmptyState
              icon={Target}
              title="No upcoming deadlines"
              description="All upcoming tasks are completed! Enjoy the breather or add your next assignment."
              actionLabel="Add Assignment"
              onAction={() => setTaskModalOpen(true)}
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingDeadlines.map((t) => {
                const sub = subjectMap[t.subjectId];
                const urgent = t.priority === 'High' || isOverdue(t.dueDate);
                return (
                  <div key={t.id} className="flex items-center gap-3.5 py-3.5 first:pt-1 last:pb-1">
                    <div
                      className="w-1.5 h-10 rounded-full shrink-0"
                      style={{ backgroundColor: sub?.color || '#6366f1' }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {t.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {sub?.name || 'General'} · {formatReadableDate(t.dueDate)}
                      </p>
                    </div>
                    <span
                      className={`badge shrink-0 ${
                        urgent
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {getRelativeDayLabel(t.dueDate)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* D. Subject Progress */}
        <section className="xl:col-span-6 card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Subject Progress
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Combined progress from completed tasks & study hours
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/subjects')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              Manage
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {subjectStats.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No subjects added yet"
              description="Create subjects to track tasks, study hours, and course completion progress."
              actionLabel="Add Subject"
              onAction={() => setSubjectModalOpen(true)}
            />
          ) : (
            <div className="space-y-4">
              {subjectStats.slice(0, 6).map((s) => (
                <div key={s.id}>
                  <div className="flex items-center justify-between gap-2 text-sm mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {s.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-xs">
                      <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">
                        {s.completedTasks}/{s.totalTasks} tasks · {formatHours(s.studyHours)}
                      </span>
                      <span className="font-bold w-9 text-right" style={{ color: s.color }}>
                        {s.progress}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${s.progress}%`, backgroundColor: s.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Quick Action Modals */}
      <TaskFormModal isOpen={taskModalOpen} onClose={() => setTaskModalOpen(false)} />
      <SubjectFormModal isOpen={subjectModalOpen} onClose={() => setSubjectModalOpen(false)} />
      <SessionFormModal isOpen={sessionModalOpen} onClose={() => setSessionModalOpen(false)} />
      <NoteFormModal isOpen={noteModalOpen} onClose={() => setNoteModalOpen(false)} />
    </div>
  );
}
