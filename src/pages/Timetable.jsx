import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Clock, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import {
  DAY_NAMES,
  formatTime12h,
  getDayNameFromISO,
  getTodayISO,
  isValidTimeRange,
} from '../utils/dateUtils';

export default function Timetable() {
  const {
    timetable,
    subjects,
    subjectMap,
    addTimetableEntry,
    updateTimetableEntry,
    deleteTimetableEntry,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [entryToDelete, setEntryToDelete] = useState(null);
  const [form, setForm] = useState({
    subjectId: '',
    day: 'Monday',
    startTime: '09:00',
    endTime: '10:30',
    description: '',
  });
  const [error, setError] = useState('');

  const todayName = getDayNameFromISO(getTodayISO());

  useEffect(() => {
    if (modalOpen) {
      if (editingEntry) {
        setForm({
          subjectId: editingEntry.subjectId || '',
          day: editingEntry.day || 'Monday',
          startTime: editingEntry.startTime || '09:00',
          endTime: editingEntry.endTime || '10:30',
          description: editingEntry.description || '',
        });
      }
      setError('');
    }
  }, [modalOpen, editingEntry]);

  const entriesByDay = useMemo(() => {
    const map = {};
    DAY_NAMES.forEach((d) => {
      map[d] = timetable
        .filter((e) => e.day === d)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    return map;
  }, [timetable]);

  const openAdd = (day = 'Monday') => {
    setEditingEntry(null);
    setForm({
      subjectId: subjects[0]?.id || '',
      day,
      startTime: '09:00',
      endTime: '10:30',
      description: '',
    });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (entry) => {
    setEditingEntry(entry);
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidTimeRange(form.startTime, form.endTime)) {
      setError('Invalid time range: end time must be later than start time.');
      return;
    }
    const res = editingEntry
      ? updateTimetableEntry(editingEntry.id, form)
      : addTimetableEntry(form);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setModalOpen(false);
    setEditingEntry(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Weekly Timetable
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Color-coded Monday–Sunday schedule for lectures, labs, and recurring study blocks.
          </p>
        </div>
        <button type="button" onClick={() => openAdd(todayName || 'Monday')} className="btn-primary shrink-0">
          <Plus className="w-4 h-4" />
          Add Timetable Slot
        </button>
      </div>

      {/* Subject Color Legend */}
      {subjects.length > 0 && (
        <div className="card p-3.5 flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
            Legend:
          </span>
          {subjects.map((s) => (
            <span
              key={s.id}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              {s.name}
            </span>
          ))}
        </div>
      )}

      {/* Weekly Timetable Grid */}
      {timetable.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Your timetable is empty"
          description="Add your weekly classes, lab slots, and regular self-study blocks to stay organized Monday through Sunday."
          actionLabel="Add First Slot"
          onAction={() => openAdd('Monday')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-3.5">
          {DAY_NAMES.map((day) => {
            const isCurrentDay = day === todayName;
            const slots = entriesByDay[day] || [];
            return (
              <div
                key={day}
                className={`card overflow-hidden flex flex-col min-h-[240px] ${
                  isCurrentDay ? 'ring-2 ring-indigo-500/60 border-indigo-400 dark:border-indigo-500' : ''
                }`}
              >
                <div
                  className={`px-3.5 py-3 border-b flex items-center justify-between ${
                    isCurrentDay
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-transparent'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 border-slate-100 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <h2 className="text-sm font-bold">{day}</h2>
                    {isCurrentDay && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-100">
                        Today
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => openAdd(day)}
                    className={`p-1 rounded-lg transition-colors ${
                      isCurrentDay
                        ? 'bg-white/20 hover:bg-white/30 text-white'
                        : 'bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                    title={`Add slot on ${day}`}
                    aria-label={`Add slot on ${day}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-2.5 space-y-2.5 flex-1">
                  {slots.length === 0 ? (
                    <div className="flex items-center justify-center h-28 text-xs text-slate-400 dark:text-slate-500">
                      No classes
                    </div>
                  ) : (
                    slots.map((entry) => {
                      const sub = subjectMap[entry.subjectId];
                      const color = sub?.color || '#6366f1';
                      return (
                        <div
                          key={entry.id}
                          className="group relative p-3 rounded-xl border-l-4 transition-all hover:shadow-md"
                          style={{
                            borderLeftColor: color,
                            backgroundColor: `${color}14`,
                          }}
                        >
                          <p
                            className="text-xs font-extrabold leading-snug pr-1"
                            style={{ color }}
                          >
                            {sub?.name || 'Study Block'}
                          </p>
                          <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 mt-1">
                            <Clock className="w-3 h-3 shrink-0" />
                            {formatTime12h(entry.startTime)} – {formatTime12h(entry.endTime)}
                          </p>
                          {entry.description && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                              {entry.description}
                            </p>
                          )}

                          <div className="flex items-center justify-end gap-1 mt-2 pt-1.5 border-t border-black/5 dark:border-white/5">
                            <button
                              type="button"
                              onClick={() => openEdit(entry)}
                              className="p-1 rounded hover:bg-white/70 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-600"
                              aria-label="Edit timetable slot"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEntryToDelete(entry)}
                              className="p-1 rounded hover:bg-white/70 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600"
                              aria-label="Delete timetable slot"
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

      {/* Add/Edit Timetable Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingEntry(null);
        }}
        title={editingEntry ? 'Edit Timetable Slot' : 'Add Timetable Slot'}
        subtitle="Add a recurring class, lab, or weekly study session."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300 font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tt-subject" className="label-text">
                Subject
              </label>
              <select
                id="tt-subject"
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                className="input-field"
              >
                <option value="">General Self-Study</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tt-day" className="label-text">
                Day of Week *
              </label>
              <select
                id="tt-day"
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value })}
                className="input-field"
              >
                {DAY_NAMES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tt-start" className="label-text">
                Start Time *
              </label>
              <input
                id="tt-start"
                type="time"
                value={form.startTime}
                onChange={(e) => {
                  setForm({ ...form, startTime: e.target.value });
                  setError('');
                }}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="tt-end" className="label-text">
                End Time *
              </label>
              <input
                id="tt-end"
                type="time"
                value={form.endTime}
                onChange={(e) => {
                  setForm({ ...form, endTime: e.target.value });
                  setError('');
                }}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="tt-desc" className="label-text">
              Room / Description
            </label>
            <input
              id="tt-desc"
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="e.g., Lecture – Room CS-204"
              className="input-field"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingEntry ? 'Save Changes' : 'Add Slot'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(entryToDelete)}
        onClose={() => setEntryToDelete(null)}
        onConfirm={() => entryToDelete && deleteTimetableEntry(entryToDelete.id)}
        title="Delete Timetable Slot?"
        message="Remove this recurring entry from your weekly timetable?"
        confirmLabel="Delete Slot"
      />
    </div>
  );
}
