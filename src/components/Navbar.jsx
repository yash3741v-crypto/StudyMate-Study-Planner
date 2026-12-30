import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Calendar,
  CalendarClock,
  CheckCheck,
  CheckSquare,
  Menu,
  Moon,
  Search,
  Settings,
  StickyNote,
  Sun,
  X,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLongDate } from '../utils/dateUtils';

export default function Navbar({ onOpenMobileMenu }) {
  const navigate = useNavigate();
  const {
    tasks,
    subjects,
    notes,
    studySessions,
    subjectMap,
    settings,
    toggleTheme,
    notifications,
    dismissNotification,
    dismissAllNotifications,
    searchQuery,
    setSearchQuery,
  } = useApp();

  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchFocused(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const matchedTasks = tasks
      .filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (subjectMap[t.subjectId]?.name || '').toLowerCase().includes(q)
      )
      .slice(0, 4);
    const matchedSubjects = subjects
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
      )
      .slice(0, 3);
    const matchedNotes = notes
      .filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.category.toLowerCase().includes(q)
      )
      .slice(0, 3);
    const matchedSessions = studySessions
      .filter(
        (s) =>
          s.description.toLowerCase().includes(q) ||
          (subjectMap[s.subjectId]?.name || '').toLowerCase().includes(q)
      )
      .slice(0, 3);

    const total =
      matchedTasks.length + matchedSubjects.length + matchedNotes.length + matchedSessions.length;

    return { matchedTasks, matchedSubjects, matchedNotes, matchedSessions, total };
  }, [searchQuery, tasks, subjects, notes, studySessions, subjectMap]);

  const initials = (settings.profile.name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleJump = (route) => {
    setSearchFocused(false);
    navigate(route);
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: mobile menu + global search */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div ref={searchRef} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            placeholder="Search tasks, subjects, notes, sessions..."
            className="w-full pl-10 pr-9 py-2 rounded-xl text-sm bg-slate-100/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-transparent focus:border-indigo-400 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
            aria-label="Global search"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Global search dropdown */}
          {searchFocused && searchResults && (
            <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-40 max-h-[70vh] overflow-y-auto animate-fade-in">
              {searchResults.total === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  No results found for <span className="font-semibold">"{searchQuery}"</span>
                </div>
              ) : (
                <div className="p-2 divide-y divide-slate-100 dark:divide-slate-800">
                  {searchResults.matchedTasks.length > 0 && (
                    <div className="py-1.5">
                      <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Tasks
                      </p>
                      {searchResults.matchedTasks.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleJump('/tasks')}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          <CheckSquare className="w-4 h-4 text-indigo-500 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                              {t.title}
                            </p>
                            <p className="text-xs text-slate-400 truncate">
                              {subjectMap[t.subjectId]?.name || 'General'} · {t.status}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.matchedSubjects.length > 0 && (
                    <div className="py-1.5">
                      <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Subjects
                      </p>
                      {searchResults.matchedSubjects.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleJump('/subjects')}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          <BookOpen className="w-4 h-4 shrink-0" style={{ color: s.color }} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                              {s.name}
                            </p>
                            <p className="text-xs text-slate-400 truncate">
                              Target {s.targetHours}h
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.matchedNotes.length > 0 && (
                    <div className="py-1.5">
                      <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Notes
                      </p>
                      {searchResults.matchedNotes.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleJump('/notes')}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          <StickyNote className="w-4 h-4 text-purple-500 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                              {n.title}
                            </p>
                            <p className="text-xs text-slate-400 truncate">{n.category}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.matchedSessions.length > 0 && (
                    <div className="py-1.5">
                      <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Study Sessions
                      </p>
                      {searchResults.matchedSessions.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleJump('/planner')}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          <CalendarClock className="w-4 h-4 text-blue-500 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                              {s.description || subjectMap[s.subjectId]?.name || 'Study Session'}
                            </p>
                            <p className="text-xs text-slate-400 truncate">
                              {s.date} · {s.startTime}–{s.endTime}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: date, theme toggle, notifications, profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 text-xs font-medium text-slate-600 dark:text-slate-300">
          <Calendar className="w-3.5 h-3.5 text-indigo-500" />
          <span>{formatLongDate(new Date())}</span>
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {settings.theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-indigo-600" />
          )}
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                {notifications.length > 9 ? '9+' : notifications.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-40 animate-fade-in">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Notifications</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {notifications.length === 0
                      ? 'All caught up!'
                      : `${notifications.length} active reminder${notifications.length === 1 ? '' : 's'}`}
                  </p>
                </div>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={dismissAllNotifications}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Clear all
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <div className="py-10 px-4 text-center">
                    <Bell className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      No new notifications
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      You're right on top of your study schedule.
                    </p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(n.route);
                        }}
                        className="flex items-start gap-3 flex-1 text-left min-w-0"
                      >
                        <div
                          className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                            n.severity === 'high'
                              ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-500'
                              : n.severity === 'medium'
                              ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-500'
                              : 'bg-blue-50 dark:bg-blue-500/15 text-blue-500'
                          }`}
                        >
                          {n.type === 'session' ? (
                            <Clock className="w-4 h-4" />
                          ) : (
                            <AlertCircle className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                            {n.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {n.subtitle}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => dismissNotification(n.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
                        aria-label="Dismiss notification"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="User profile menu"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">
              {initials || 'ST'}
            </div>
            <span className="hidden sm:block text-sm font-semibold text-slate-700 dark:text-slate-200 max-w-[120px] truncate">
              {settings.profile.name}
            </span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-40 animate-fade-in">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {settings.profile.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {settings.profile.email || settings.profile.major || 'Student'}
                </p>
              </div>
              <div className="p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  Profile & Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleTheme();
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {settings.theme === 'dark' ? (
                    <Sun className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Moon className="w-4 h-4 text-indigo-500" />
                  )}
                  Switch to {settings.theme === 'dark' ? 'Light' : 'Dark'} Mode
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
