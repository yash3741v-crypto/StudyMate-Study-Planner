import React from 'react';
import { CheckCircle2, Clock, ListTodo, Pencil, Trash2 } from 'lucide-react';
import { formatHours } from '../utils/dateUtils';

export default function SubjectCard({ subject, onEdit, onDelete }) {
  return (
    <div className="card card-hover p-5 flex flex-col h-full overflow-hidden relative">
      {/* Top color accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1.5"
        style={{ backgroundColor: subject.color }}
      />

      <div className="flex items-start justify-between gap-3 pt-1">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shrink-0 shadow-sm"
            style={{ backgroundColor: subject.color }}
          >
            {subject.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
              {subject.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Target: {formatHours(subject.targetHours)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(subject)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
            aria-label={`Edit ${subject.name}`}
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(subject)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            aria-label={`Delete ${subject.name}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {subject.description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 line-clamp-2 flex-1">
          {subject.description}
        </p>
      )}
      {!subject.description && <div className="flex-1" />}

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="text-center p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400">
            <ListTodo className="w-3.5 h-3.5" />
            <span className="text-[11px] font-medium">Tasks</span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
            {subject.totalTasks}
          </p>
        </div>
        <div className="text-center p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center justify-center gap-1 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span className="text-[11px] font-medium">Done</span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
            {subject.completedTasks}
          </p>
        </div>
        <div className="text-center p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center justify-center gap-1 text-blue-600 dark:text-blue-400">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-[11px] font-medium">Hours</span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
            {formatHours(subject.studyHours)}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold text-slate-600 dark:text-slate-300">Progress</span>
          <span className="font-bold" style={{ color: subject.color }}>
            {subject.progress}%
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${subject.progress}%`,
              backgroundColor: subject.color,
            }}
          />
        </div>
      </div>
    </div>
  );
}
