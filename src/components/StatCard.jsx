import React from 'react';

const TONE_MAP = {
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-500/15',
    text: 'text-blue-600 dark:text-blue-400',
    ring: 'ring-blue-100 dark:ring-blue-500/20',
  },
  indigo: {
    bg: 'bg-indigo-50 dark:bg-indigo-500/15',
    text: 'text-indigo-600 dark:text-indigo-400',
    ring: 'ring-indigo-100 dark:ring-indigo-500/20',
  },
  purple: {
    bg: 'bg-purple-50 dark:bg-purple-500/15',
    text: 'text-purple-600 dark:text-purple-400',
    ring: 'ring-purple-100 dark:ring-purple-500/20',
  },
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-500/15',
    text: 'text-emerald-600 dark:text-emerald-400',
    ring: 'ring-emerald-100 dark:ring-emerald-500/20',
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-500/15',
    text: 'text-amber-600 dark:text-amber-400',
    ring: 'ring-amber-100 dark:ring-amber-500/20',
  },
  cyan: {
    bg: 'bg-cyan-50 dark:bg-cyan-500/15',
    text: 'text-cyan-600 dark:text-cyan-400',
    ring: 'ring-cyan-100 dark:ring-cyan-500/20',
  },
};

export default function StatCard({ icon: Icon, label, value, sublabel, tone = 'indigo', onClick }) {
  const styles = TONE_MAP[tone] || TONE_MAP.indigo;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`card p-5 text-left w-full ${
        onClick ? 'card-hover cursor-pointer' : 'hover:shadow-card-hover'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
            {label}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2 tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ring-1 shrink-0 ${styles.bg} ${styles.text} ${styles.ring}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {sublabel && (
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-3 truncate">
          {sublabel}
        </p>
      )}
    </Wrapper>
  );
}
