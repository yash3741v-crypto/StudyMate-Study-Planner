import React from 'react';
import { Calendar, Check, Pencil, Trash2, AlertCircle } from 'lucide-react';
import { formatReadableDate, getRelativeDayLabel, isOverdue } from '../utils/dateUtils';

const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 ring-1 ring-rose-200/70 dark:ring-rose-500/30',
  Medium:
    'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 ring-1 ring-amber-200/70 dark:ring-amber-500/30',
  Low: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 ring-1 ring-emerald-200/70 dark:ring-emerald-500/30',
};

const STATUS_STYLES = {
  Completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  'In Progress': 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  Pending: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

export default function TaskCard({ task, subject, onToggleComplete, onEdit, onDelete }) {
  const isCompleted = task.status === 'Completed';
  const overdue = !isCompleted && isOverdue(task.dueDate);

  return (
    <div
      className={`group card card-hover p-4 sm:p-5 flex items-start gap-3.5 ${
        isCompleted ? 'opacity-75' : ''
      }`}
    >
      {/* Completion checkbox */}
      <button
        type="button"
        onClick={() => onToggleComplete(task.id)}
        className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all duration-150 ${
          isCompleted
            ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
            : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500 dark:hover:border-indigo-400'
        }`}
        aria-label={isCompleted ? 'Mark task as pending' : 'Mark task as completed'}
        title={isCompleted ? 'Mark as pending' : 'Mark as completed'}
      >
        {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
      </button>

      {/* Main content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3
            className={`text-sm sm:text-base font-bold leading-snug ${
              isCompleted
                ? 'line-through text-slate-400 dark:text-slate-500'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {task.title}
          </h3>

          <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
              aria-label="Edit task"
              title="Edit task"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
              aria-label="Delete task"
              title="Delete task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {task.description && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
            {task.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 mt-3">
          {subject && (
            <span
              className="badge"
              style={{
                backgroundColor: `${subject.color}18`,
                color: subject.color,
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: subject.color }}
              />
              {subject.name}
            </span>
          )}

          <span className={`badge ${PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium}`}>
            {task.priority}
          </span>

          <span className={`badge ${STATUS_STYLES[task.status] || STATUS_STYLES.Pending}`}>
            {task.status}
          </span>

          {task.dueDate && (
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium ml-auto ${
                overdue
                  ? 'text-rose-600 dark:text-rose-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
              title={formatReadableDate(task.dueDate, { includeYear: true })}
            >
              {overdue ? <AlertCircle className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
              {getRelativeDayLabel(task.dueDate)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
