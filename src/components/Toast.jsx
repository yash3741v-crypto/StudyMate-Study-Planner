import React from 'react';
import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STYLES = {
  success: {
    icon: CheckCircle2,
    wrap: 'bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-500/40 text-slate-800 dark:text-slate-100',
    iconColor: 'text-emerald-500',
  },
  error: {
    icon: AlertCircle,
    wrap: 'bg-white dark:bg-slate-900 border-rose-200 dark:border-rose-500/40 text-slate-800 dark:text-slate-100',
    iconColor: 'text-rose-500',
  },
  warning: {
    icon: AlertTriangle,
    wrap: 'bg-white dark:bg-slate-900 border-amber-200 dark:border-amber-500/40 text-slate-800 dark:text-slate-100',
    iconColor: 'text-amber-500',
  },
  info: {
    icon: Info,
    wrap: 'bg-white dark:bg-slate-900 border-blue-200 dark:border-blue-500/40 text-slate-800 dark:text-slate-100',
    iconColor: 'text-blue-500',
  },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const cfg = STYLES[toast.type] || STYLES.success;
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg animate-slide-in-right ${cfg.wrap}`}
          >
            <Icon className={`w-5 h-5 shrink-0 ${cfg.iconColor}`} />
            <p className="text-sm font-medium flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
