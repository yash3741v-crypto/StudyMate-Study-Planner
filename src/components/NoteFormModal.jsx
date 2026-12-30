import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import { useApp } from '../context/AppContext';
import { NOTE_CATEGORIES } from '../utils/seedData';

export default function NoteFormModal({ isOpen, onClose, editingNote = null }) {
  const { addNote, updateNote } = useApp();
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: NOTE_CATEGORIES[0],
    pinned: false,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (editingNote) {
        setForm({
          title: editingNote.title || '',
          content: editingNote.content || '',
          category: editingNote.category || NOTE_CATEGORIES[0],
          pinned: Boolean(editingNote.pinned),
        });
      } else {
        setForm({
          title: '',
          content: '',
          category: NOTE_CATEGORIES[0],
          pinned: false,
        });
      }
      setError('');
    }
  }, [isOpen, editingNote]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Please enter a note title.');
      return;
    }
    const res = editingNote ? updateNote(editingNote.id, form) : addNote(form);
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
      title={editingNote ? 'Edit Note' : 'Create Note'}
      subtitle="Capture key concepts, formulas, lecture summaries, and exam reminders."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300 font-medium">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="note-title" className="label-text">
            Note Title *
          </label>
          <input
            id="note-title"
            type="text"
            autoFocus
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Sorting Algorithms Summary"
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="note-category" className="label-text">
              Category
            </label>
            <select
              id="note-category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            >
              {NOTE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2.5 h-[42px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Pin important note
            </span>
          </label>
        </div>

        <div>
          <label htmlFor="note-content" className="label-text">
            Content
          </label>
          <textarea
            id="note-content"
            rows={8}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            placeholder="Write your study note here..."
            className="input-field resize-y font-mono text-[13px] leading-relaxed"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {editingNote ? 'Save Note' : 'Create Note'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
