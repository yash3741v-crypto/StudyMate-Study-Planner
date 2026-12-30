import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import { useApp } from '../context/AppContext';
import { formatHours, getDurationHours, getTodayISO, isValidTimeRange } from '../utils/dateUtils';

export default function SessionFormModal({ isOpen, onClose, editingSession = null, defaultDate = '' }) {
  const { subjects, addStudySession, updateStudySession } = useApp();
  const [form, setForm] = useState({
    subjectId: '',
    date: getTodayISO(),
    startTime: '09:00',
    endTime: '11:00',
    description: '',
    completed: false,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (editingSession) {
        setForm({
          subjectId: editingSession.subjectId || '',
          date: editingSession.date || getTodayISO(),
          startTime: editingSession.startTime || '09:00',
          endTime: editingSession.endTime || '11:00',
          description: editingSession.description || '',
          completed: Boolean(editingSession.completed),
        });
      } else {
        setForm({
          subjectId: subjects[0]?.id || '',
          date: defaultDate || getTodayISO(),
          startTime: '14:00',
          endTime: '16:00',
          description: '',
          completed: false,
        });
      }
      setError('');
    }
  }, [isOpen, editingSession, subjects, defaultDate]);

  const duration = getDurationHours(form.startTime, form.endTime);
  const timeInvalid = form.startTime && form.endTime && !isValidTimeRange(form.startTime, form.endTime);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.date) {
      setError('Please select a study date.');
      return;
    }
    if (!isValidTimeRange(form.startTime, form.endTime)) {
      setError('Invalid time range: end time must be later than start time.');
      return;
    }
    const res = editingSession
      ? updateStudySession(editingSession.id, form)
      : addStudySession(form);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingSession ? 'Edit Study Session' : 'Plan Study Session'}
      subtitle="Block focused study time and track completed hours."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300 font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="session-subject" className="label-text">
              Subject
            </label>
            <select
              id="session-subject"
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
            <label htmlFor="session-date" className="label-text">
              Study Date *
            </label>
            <input
              id="session-date"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="session-start" className="label-text">
              Start Time *
            </label>
            <input
              id="session-start"
              type="time"
              value={form.startTime}
              onChange={(e) => {
                setForm({ ...form, startTime: e.target.value });
                setError('');
              }}
              className={`input-field ${timeInvalid ? 'border-rose-400 focus:border-rose-500' : ''}`}
            />
          </div>

          <div>
            <label htmlFor="session-end" className="label-text">
              End Time *
            </label>
            <input
              id="session-end"
              type="time"
              value={form.endTime}
              onChange={(e) => {
                setForm({ ...form, endTime: e.target.value });
                setError('');
              }}
              className={`input-field ${timeInvalid ? 'border-rose-400 focus:border-rose-500' : ''}`}
            />
          </div>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs font-medium flex items-center justify-between">
          <span className="text-slate-500 dark:text-slate-400">Session Duration</span>
          <span
            className={
              timeInvalid
                ? 'text-rose-600 dark:text-rose-400 font-semibold'
                : 'text-indigo-600 dark:text-indigo-400 font-bold'
            }
          >
            {timeInvalid ? 'End time must be after start time' : formatHours(duration)}
          </span>
        </div>

        <div>
          <label htmlFor="session-desc" className="label-text">
            Session Focus / Description
          </label>
          <textarea
            id="session-desc"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What topics or practice problems will you cover?"
            className="input-field resize-none"
          />
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.completed}
            onChange={(e) => setForm({ ...form, completed: e.target.checked })}
            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Mark this session as already completed
          </span>
        </label>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {editingSession ? 'Save Changes' : 'Schedule Session'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
