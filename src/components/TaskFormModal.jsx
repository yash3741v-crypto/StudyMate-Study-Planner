import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import { useApp } from '../context/AppContext';
import { getTodayISO } from '../utils/dateUtils';

const EMPTY_FORM = {
  title: '',
  description: '',
  subjectId: '',
  dueDate: getTodayISO(),
  priority: 'Medium',
  status: 'Pending',
};

export default function TaskFormModal({ isOpen, onClose, editingTask = null }) {
  const { subjects, addTask, updateTask } = useApp();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (editingTask) {
        setForm({
          title: editingTask.title || '',
          description: editingTask.description || '',
          subjectId: editingTask.subjectId || '',
          dueDate: editingTask.dueDate || getTodayISO(),
          priority: editingTask.priority || 'Medium',
          status: editingTask.status || 'Pending',
        });
      } else {
        setForm({
          ...EMPTY_FORM,
          dueDate: getTodayISO(),
          subjectId: subjects[0]?.id || '',
        });
      }
      setError('');
    }
  }, [isOpen, editingTask, subjects]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Please enter a task title.');
      return;
    }
    if (!form.dueDate) {
      setError('Please select a due date.');
      return;
    }
    const res = editingTask ? updateTask(editingTask.id, form) : addTask(form);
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
      title={editingTask ? 'Edit Task' : 'Add New Task'}
      subtitle={editingTask ? 'Update task details below.' : 'Organize an assignment, quiz, or study goal.'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300 font-medium">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="task-title" className="label-text">
            Task Title *
          </label>
          <input
            id="task-title"
            type="text"
            autoFocus
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Complete Graph Theory Assignment"
            className="input-field"
          />
        </div>

        <div>
          <label htmlFor="task-desc" className="label-text">
            Description
          </label>
          <textarea
            id="task-desc"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Add notes, chapters, or submission instructions..."
            className="input-field resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="task-subject" className="label-text">
              Subject
            </label>
            <select
              id="task-subject"
              value={form.subjectId}
              onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
              className="input-field"
            >
              <option value="">General / Unassigned</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="task-due" className="label-text">
              Due Date *
            </label>
            <input
              id="task-due"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="task-priority" className="label-text">
              Priority
            </label>
            <select
              id="task-priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="input-field"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div>
            <label htmlFor="task-status" className="label-text">
              Status
            </label>
            <select
              id="task-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="input-field"
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {editingTask ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
