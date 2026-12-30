import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import SessionFormModal from '../components/SessionFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import {
  addDaysISO,
  formatHours,
  formatReadableDate,
  formatTime12h,
  getDurationHours,
  getTodayISO,
  getWeekDates,
  parseLocalDate,
} from '../utils/dateUtils';

export default function Planner() {
  const { studySessions, subjectMap, toggleStudySessionCompleted, deleteStudySession } = useApp();

  const [viewMode, setViewMode] = useState('weekly'); // 'daily' | 'weekly'
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [defaultModalDate, setDefaultModalDate] = useState(getTodayISO());
  const [sessionToDelete, setSessionToDelete] = useState(null);

  const weekDates = useMemo(() => {
    const refDate = parseLocalDate(selectedDate) || new Date();
    return getWeekDates(refDate);
  }, [selectedDate]);

  const weekISOSet = useMemo(() => new Set(weekDates.map((d) => d.iso)), [weekDates]);

  const stats = useMemo(() => {
    const scope =
      viewMode === 'daily'
        ? studySessions.filter((s) => s.date === selectedDate)
        : studySessions.filter((s) => weekISOSet.has(s.date));
    const planned = scope.reduce((sum, s) => sum + getDurationHours(s.startTime, s.endTime), 0);
    const completed = scope
      .filter((s) => s.completed)
      .reduce((sum, s) => sum + getDurationHours(s.startTime, s.endTime), 0);
    return {
      count: scope.length,
      completedCount: scope.filter((s) => s.completed).length,
      planned: Math.round(planned * 10) / 10,
      completed: Math.round(completed * 10) / 10,
    };
  }, [studySessions, viewMode, selectedDate, weekISOSet]);

  const allTimeStats = useMemo(() => {
    const totalPlanned = studySessions.reduce(
      (sum, s) => sum + getDurationHours(s.startTime, s.endTime),
      0
    );
    const totalCompleted = studySessions
      .filter((s) => s.completed)
      .reduce((sum, s) => sum + getDurationHours(s.startTime, s.endTime), 0);
    return {
      totalPlanned: Math.round(totalPlanned * 10) / 10,
      totalCompleted: Math.round(totalCompleted * 10) / 10,
    };
  }, [studySessions]);

  const dailySessions = useMemo(
    () =>
      studySessions
        .filter((s) => s.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [studySessions, selectedDate]
  );

  const navigatePeriod = (dir) => {
    setSelectedDate((prev) => addDaysISO(prev, dir * (viewMode === 'daily' ? 1 : 7)));
  };

  const openAdd = (dateISO = selectedDate) => {
    setEditingSession(null);
    setDefaultModalDate(dateISO);
    setModalOpen(true);
  };

  const openEdit = (session) => {
    setEditingSession(session);
    setDefaultModalDate(session.date);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Study Planner
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Schedule focused study blocks and track your completed hours.
          </p>
        </div>
        <button type="button" onClick={() => openAdd(selectedDate)} className="btn-primary shrink-0">
          <Plus className="w-4 h-4" />
          Add Study Session
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {viewMode === 'daily' ? 'Day Planned' : 'Week Planned'}
          </p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {formatHours(stats.planned)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {stats.count} session{stats.count === 1 ? '' : 's'}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {viewMode === 'daily' ? 'Day Completed' : 'Week Completed'}
          </p>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {formatHours(stats.completed)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {stats.completedCount} done
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Planned Hours
          </p>
          <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
            {formatHours(allTimeStats.totalPlanned)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">All scheduled blocks</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Completed Hours
          </p>
          <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
            {formatHours(allTimeStats.totalCompleted)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Verified study time</p>
        </div>
      </div>

      {/* Controls */}
      <div className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 self-start">
          <button
            type="button"
            onClick={() => setViewMode('daily')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
              viewMode === 'daily'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Daily Schedule
          </button>
          <button
            type="button"
            onClick={() => setViewMode('weekly')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
              viewMode === 'weekly'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Weekly Schedule
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigatePeriod(-1)}
            className="btn-secondary p-2"
            aria-label="Previous period"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 text-sm font-bold text-slate-800 dark:text-slate-100 min-w-[170px] text-center">
            {viewMode === 'daily'
              ? formatReadableDate(selectedDate, { includeWeekday: true, includeYear: true })
              : `${formatReadableDate(weekDates[0].iso)} – ${formatReadableDate(weekDates[6].iso)}`}
          </span>
          <button
            type="button"
            onClick={() => navigatePeriod(1)}
            className="btn-secondary p-2"
            aria-label="Next period"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate(getTodayISO())}
            className="btn-secondary py-2 px-3 text-xs font-semibold"
          >
            Today
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="input-field py-1.5 px-2.5 w-auto text-xs"
            aria-label="Jump to date"
          />
        </div>
      </div>

      {/* Daily View */}
      {viewMode === 'daily' ? (
        dailySessions.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No study sessions scheduled for this day"
            description={`Plan a focused session on ${formatReadableDate(selectedDate, { includeWeekday: true })} to keep your momentum going.`}
            actionLabel="Schedule Session"
            onAction={() => openAdd(selectedDate)}
          />
        ) : (
          <div className="space-y-3">
            {dailySessions.map((session) => {
              const sub = subjectMap[session.subjectId];
              const color = sub?.color || '#6366f1';
              const dur = getDurationHours(session.startTime, session.endTime);
              return (
                <div
                  key={session.id}
                  className={`card card-hover p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 border-l-4 ${
                    session.completed ? 'opacity-80' : ''
                  }`}
                  style={{ borderLeftColor: color }}
                >
                  <button
                    type="button"
                    onClick={() => toggleStudySessionCompleted(session.id)}
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                      session.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                    }`}
                    aria-label={session.completed ? 'Mark session pending' : 'Mark session completed'}
                  >
                    {session.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-base font-bold ${
                          session.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {sub?.name || 'General Self-Study'}
                      </h3>
                      <span
                        className="badge"
                        style={{ backgroundColor: `${color}18`, color }}
                      >
                        {formatHours(dur)}
                      </span>
                      {session.completed && (
                        <span className="badge bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                          Completed
                        </span>
                      )}
                    </div>
                    {session.description && (
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {session.description}
                      </p>
                    )}
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 mt-2">
                      <Clock className="w-3.5 h-3.5" />
                      {formatTime12h(session.startTime)} – {formatTime12h(session.endTime)}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => openEdit(session)}
                      className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
                      aria-label="Edit session"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSessionToDelete(session)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                      aria-label="Delete session"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* Weekly Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-3">
          {weekDates.map(({ dayName, shortName, iso, date }) => {
            const isTodayCol = iso === getTodayISO();
            const dayItems = studySessions
              .filter((s) => s.date === iso)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            const dayHours = dayItems.reduce(
              (sum, s) => sum + getDurationHours(s.startTime, s.endTime),
              0
            );

            return (
              <div
                key={iso}
                className={`card p-3.5 flex flex-col min-h-[220px] ${
                  isTodayCol ? 'ring-2 ring-indigo-500/60 border-indigo-400 dark:border-indigo-500' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <p
                      className={`text-xs font-bold uppercase tracking-wider ${
                        isTodayCol
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {shortName}
                    </p>
                    <p className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                      {date.getDate()}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {dayHours > 0 && (
                      <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                        {formatHours(dayHours)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openAdd(iso)}
                      className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors"
                      title={`Add session for ${dayName}`}
                      aria-label={`Add session for ${dayName}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 flex-1">
                  {dayItems.length === 0 ? (
                    <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-6">
                      Free day
                    </p>
                  ) : (
                    dayItems.map((s) => {
                      const sub = subjectMap[s.subjectId];
                      const color = sub?.color || '#6366f1';
                      return (
                        <div
                          key={s.id}
                          className={`p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 text-xs transition-all hover:shadow-sm ${
                            s.completed ? 'opacity-70' : ''
                          }`}
                          style={{ backgroundColor: `${color}12` }}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <button
                              type="button"
                              onClick={() => toggleStudySessionCompleted(s.id)}
                              className="flex items-center gap-1.5 text-left font-bold truncate"
                              style={{ color }}
                              title="Toggle completed"
                            >
                              <span
                                className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                                  s.completed
                                    ? 'bg-emerald-500 border-emerald-500 text-white'
                                    : 'border-current'
                                }`}
                              >
                                {s.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </span>
                              <span className={`truncate ${s.completed ? 'line-through' : ''}`}>
                                {sub?.name || 'Study'}
                              </span>
                            </button>
                          </div>
                          <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-1">
                            {s.startTime} – {s.endTime}
                          </p>
                          {s.description && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                              {s.description}
                            </p>
                          )}
                          <div className="flex items-center justify-end gap-1 mt-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(s)}
                              className="p-1 rounded hover:bg-white/60 dark:hover:bg-slate-800 text-slate-500"
                              aria-label="Edit session"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setSessionToDelete(s)}
                              className="p-1 rounded hover:bg-white/60 dark:hover:bg-slate-800 text-rose-500"
                              aria-label="Delete session"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <SessionFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingSession(null);
        }}
        editingSession={editingSession}
        defaultDate={defaultModalDate}
      />

      <ConfirmDialog
        isOpen={Boolean(sessionToDelete)}
        onClose={() => setSessionToDelete(null)}
        onConfirm={() => sessionToDelete && deleteStudySession(sessionToDelete.id)}
        title="Delete Study Session?"
        message="Remove this scheduled study session? Completed hours linked to it will be subtracted from your totals."
        confirmLabel="Delete Session"
      />
    </div>
  );
}
