import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import { useApp } from '../context/AppContext';
import { SUBJECT_COLORS } from '../utils/seedData';

const EMPTY_FORM = {
  name: '',
  description: '',
  color: SUBJECT_COLORS[0],
  targetHours: 12,
};

export default function SubjectFormModal({ isOpen, onClose, editingSubject = null }) {
  const { addSubject, updateSubject } = useApp();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (editingSubject) {
        setForm({
          name: editingSubject.name || '',
          description: editingSubject.description || '',
          color: editingSubject.color || SUBJECT_COLORS[0],
          targetHours: editingSubject.targetHours || 12,
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setError('');
    }
  }, [isOpen, editingSubject]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Please enter a subject name.');
      return;
    }
    const hrs = Number(form.targetHours);
    if (Number.isNaN(hrs) || hrs <= 0) {
      setError('Target study hours must be greater than 0.');
      return;
    }
    const res = editingSubject
      ? updateSubject(editingSubject.id, { ...form, targetHours: hrs })
      : addSubject({ ...form, targetHours: hrs });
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
      title={editingSubject ? 'Edit Subject' : 'Add Subject'}
      subtitle="Track tasks, sessions, and target study hours per course."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300 font-medium">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="subject-name" className="label-text">
            Subject Name *
          </label>
          <input
            id="subject-name"
            type="text"
            autoFocus
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g., Machine Learning"
            className="input-field"
          />
        </div>

        <div>
          <label htmlFor="subject-desc" className="label-text">
            Description
          </label>
          <textarea
            id="subject-desc"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Key topics, syllabus overview, or instructor info..."
            className="input-field resize-none"
          />
        </div>

        <div>
          <label htmlFor="subject-hours" className="label-text">
            Target Study Hours *
          </label>
          <input
            id="subject-hours"
            type="number"
            min="1"
            max="500"
            step="1"
            value={form.targetHours}
            onChange={(e) => setForm({ ...form, targetHours: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <span className="label-text">Accent Color</span>
          <div className="flex flex-wrap gap-2.5 mt-1">
            {SUBJECT_COLORS.map((hex) => {
              const selected = form.color === hex;
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setForm({ ...form, color: hex })}
                  className={`w-8 h-8 rounded-xl transition-transform ${
                    selected
                      ? 'scale-110 ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Select color ${hex}`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {editingSubject ? 'Save Changes' : 'Add Subject'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
