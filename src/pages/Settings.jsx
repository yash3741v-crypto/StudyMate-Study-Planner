import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Database,
  Download,
  Moon,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import ConfirmDialog from '../components/ConfirmDialog';
import { validateImportJSON } from '../utils/storage';

export default function Settings() {
  const {
    settings,
    subjects,
    tasks,
    studySessions,
    notes,
    timetable,
    updateProfile,
    updateNotificationPrefs,
    setTheme,
    exportData,
    importData,
    loadDemoData,
    clearDemoData,
    resetAllData,
    addToast,
  } = useApp();

  const [profile, setProfile] = useState(settings.profile);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmClearDemoOpen, setConfirmClearDemoOpen] = useState(false);
  const [confirmLoadDemoOpen, setConfirmLoadDemoOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState(null);
  const [importError, setImportError] = useState('');

  const fileInputRef = useRef(null);

  useEffect(() => {
    setProfile(settings.profile);
  }, [settings.profile]);

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    if (!profile.name.trim()) {
      addToast('Display name cannot be empty.', 'error');
      return;
    }
    updateProfile({
      ...profile,
      name: profile.name.trim(),
      dailyGoalHours: Math.max(1, Number(profile.dailyGoalHours) || 4),
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');

    const reader = new FileReader();
    reader.onload = () => {
      const result = validateImportJSON(String(reader.result || ''));
      if (!result.valid) {
        setImportError(result.error);
        addToast('Invalid backup file.', 'error');
      } else {
        setPendingImport(result);
      }
    };
    reader.onerror = () => {
      setImportError('Could not read the selected file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const ToggleRow = ({ label, description, checked, onChange }) => (
    <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
      <div>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
          checked ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 mt-0.5 ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Customize your profile, theme, reminders, and local backup preferences.
        </p>
      </div>

      {/* Profile Settings */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Profile Information
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Displayed on your sidebar, navbar, and welcome greeting
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-name" className="label-text">
                Display Name *
              </label>
              <input
                id="profile-name"
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="input-field"
                placeholder="Your full name"
              />
            </div>
            <div>
              <label htmlFor="profile-email" className="label-text">
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="input-field"
                placeholder="you@university.edu"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="profile-major" className="label-text">
                Major / Program
              </label>
              <input
                id="profile-major"
                type="text"
                value={profile.major}
                onChange={(e) => setProfile({ ...profile, major: e.target.value })}
                className="input-field"
                placeholder="e.g., Computer Science"
              />
            </div>
            <div>
              <label htmlFor="profile-semester" className="label-text">
                Semester / Year
              </label>
              <input
                id="profile-semester"
                type="text"
                value={profile.semester}
                onChange={(e) => setProfile({ ...profile, semester: e.target.value })}
                className="input-field"
                placeholder="e.g., 6th Semester"
              />
            </div>
            <div>
              <label htmlFor="profile-goal" className="label-text">
                Daily Study Goal (Hours)
              </label>
              <input
                id="profile-goal"
                type="number"
                min="1"
                max="16"
                value={profile.dailyGoalHours}
                onChange={(e) => setProfile({ ...profile, dailyGoalHours: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-bio" className="label-text">
              Short Bio / Study Motto
            </label>
            <textarea
              id="profile-bio"
              rows={2}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="input-field resize-none"
              placeholder="Write a quick note about your goals this semester..."
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" className="btn-primary">
              <Save className="w-4 h-4" />
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Theme Preferences */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400">
            {settings.theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Appearance & Theme
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose between crisp light mode and comfortable dark mode
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-4 ${
              settings.theme === 'light'
                ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/10'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
              <Sun className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Light Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bright, clean workspace for daytime focus
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-4 ${
              settings.theme === 'dark'
                ? 'border-indigo-500 bg-indigo-500/10'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shadow-sm">
              <Moon className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Dark Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Reduced glare for late-night study sessions
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Notification Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Control which reminders appear in your top-bar notification bell
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          <ToggleRow
            label="Tasks Due Today"
            description="Show reminders for pending tasks scheduled for today."
            checked={settings.notifications.dueTodayAlerts}
            onChange={(val) => updateNotificationPrefs({ dueTodayAlerts: val })}
          />
          <ToggleRow
            label="Overdue Alerts"
            description="Highlight tasks that have passed their due date."
            checked={settings.notifications.overdueAlerts}
            onChange={(val) => updateNotificationPrefs({ overdueAlerts: val })}
          />
          <ToggleRow
            label="Upcoming High-Priority Deadlines"
            description="Warn about high-priority tasks due within the next 3 days."
            checked={settings.notifications.upcomingDeadlines}
            onChange={(val) => updateNotificationPrefs({ upcomingDeadlines: val })}
          />
          <ToggleRow
            label="Study Session Reminders"
            description="Remind you about uncompleted study sessions planned for today."
            checked={settings.notifications.sessionReminders}
            onChange={(val) => updateNotificationPrefs({ sessionReminders: val })}
          />
        </div>
      </section>

      {/* Data Management (Export / Import / Demo / Reset) */}
      <section className="card p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Data Backup & Management
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All data is stored locally in your browser via LocalStorage
            </p>
          </div>
        </div>

        {/* Storage summary strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
          {[
            { label: 'Subjects', count: subjects.length },
            { label: 'Tasks', count: tasks.length },
            { label: 'Sessions', count: studySessions.length },
            { label: 'Notes', count: notes.length },
            { label: 'Timetable', count: timetable.length },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800"
            >
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">{item.count}</p>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        {importError && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300 font-medium">
            {importError}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={exportData} className="btn-primary">
            <Download className="w-4 h-4" />
            Export JSON Backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary"
          >
            <Upload className="w-4 h-4" />
            Import JSON Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmLoadDemoOpen(true)}
            className="btn-secondary"
          >
            <Sparkles className="w-4 h-4 text-indigo-500" />
            Load Demo Data
          </button>

          {settings.demoDataLoaded && (
            <button
              type="button"
              onClick={() => setConfirmClearDemoOpen(true)}
              className="btn-secondary"
            >
              <Trash2 className="w-4 h-4 text-amber-500" />
              Clear Demo Data
            </button>
          )}
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-rose-600 dark:text-rose-400">Danger Zone</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Permanently erase all tasks, subjects, study sessions, notes, and timetable entries.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="btn-danger shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Reset All Data
          </button>
        </div>
      </section>

      {/* Confirm dialogs */}
      <ConfirmDialog
        isOpen={Boolean(pendingImport)}
        onClose={() => setPendingImport(null)}
        onConfirm={() => {
          if (pendingImport) importData(pendingImport.data);
          setPendingImport(null);
        }}
        variant="warning"
        title="Import Backup Data?"
        message={
          pendingImport
            ? `Valid StudyMate backup detected with ${pendingImport.summary.subjects} subjects, ${pendingImport.summary.tasks} tasks, ${pendingImport.summary.studySessions} study sessions, ${pendingImport.summary.notes} notes, and ${pendingImport.summary.timetable} timetable entries. Importing will replace your current workspace data.`
            : ''
        }
        confirmLabel="Replace & Import"
      />

      <ConfirmDialog
        isOpen={confirmLoadDemoOpen}
        onClose={() => setConfirmLoadDemoOpen(false)}
        onConfirm={loadDemoData}
        variant="warning"
        title="Load Sample Demo Data?"
        message="This will replace your current items with realistic college sample data (subjects, tasks, sessions, notes, and timetable). Export a backup first if you want to keep your existing data."
        confirmLabel="Load Demo Data"
      />

      <ConfirmDialog
        isOpen={confirmClearDemoOpen}
        onClose={() => setConfirmClearDemoOpen(false)}
        onConfirm={clearDemoData}
        title="Clear Demo Data?"
        message="This clears the sample workspace so you can start adding your own subjects, tasks, and notes from scratch."
        confirmLabel="Clear Workspace"
      />

      <ConfirmDialog
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={resetAllData}
        title="Reset All Application Data?"
        message="This will permanently wipe everything stored in StudyMate LocalStorage, including your profile settings. Consider exporting a JSON backup first."
        confirmLabel="Yes, Reset Everything"
      />
    </div>
  );
}
