import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  exportAppDataToJSON,
  generateId,
  loadAppData,
  saveAppData,
  STORAGE_KEY,
} from '../utils/storage';
import { createEmptyData, createSeedData } from '../utils/seedData';
import {
  buildNotifications,
  calculateDashboardStats,
  calculateSubjectStats,
} from '../utils/calculations';
import { getTodayISO, isValidTimeRange } from '../utils/dateUtils';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const initialLoad = useRef(null);
  if (initialLoad.current === null) {
    initialLoad.current = loadAppData();
  }

  const [state, setState] = useState(initialLoad.current.data);
  const [toasts, setToasts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dismissedNotifs, setDismissedNotifs] = useState([]);

  // Persist to LocalStorage whenever state changes
  useEffect(() => {
    const res = saveAppData(state);
    if (!res.ok) {
      setToasts((prev) => [
        ...prev,
        {
          id: generateId('toast'),
          type: 'error',
          message: res.error || 'Could not save data to LocalStorage.',
        },
      ]);
    }
  }, [state]);

  // Apply light/dark theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Show subtle toast if corrupted storage was safely recovered
  useEffect(() => {
    if (initialLoad.current.recovered) {
      setToasts((prev) => [
        ...prev,
        {
          id: generateId('toast'),
          type: 'warning',
          message: 'Saved data was corrupted and safely reset to a clean workspace.',
        },
      ]);
    }
  }, []);

  // Cross-tab LocalStorage sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        const reloaded = loadAppData();
        setState(reloaded.data);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // -------------------------
  // TASKS CRUD
  // -------------------------
  const addTask = useCallback(
    (taskInput) => {
      const title = (taskInput.title || '').trim();
      if (!title) return { ok: false, error: 'Task title is required.' };
      const newTask = {
        id: generateId('task'),
        title,
        description: (taskInput.description || '').trim(),
        subjectId: taskInput.subjectId || '',
        dueDate: taskInput.dueDate || getTodayISO(),
        priority: ['Low', 'Medium', 'High'].includes(taskInput.priority) ? taskInput.priority : 'Medium',
        status: ['Pending', 'In Progress', 'Completed'].includes(taskInput.status)
          ? taskInput.status
          : 'Pending',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
      addToast('Task created successfully!');
      return { ok: true, item: newTask };
    },
    [addToast]
  );

  const updateTask = useCallback(
    (id, updates) => {
      const title = updates.title !== undefined ? updates.title.trim() : undefined;
      if (title !== undefined && !title) {
        return { ok: false, error: 'Task title cannot be empty.' };
      }
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates, ...(title !== undefined ? { title } : {}) } : t)),
      }));
      addToast('Task updated.');
      return { ok: true };
    },
    [addToast]
  );

  const toggleTaskStatus = useCallback(
    (id) => {
      let nextStatus = 'Completed';
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== id) return t;
          nextStatus = t.status === 'Completed' ? 'Pending' : 'Completed';
          return { ...t, status: nextStatus };
        }),
      }));
      addToast(nextStatus === 'Completed' ? 'Task marked as completed!' : 'Task moved back to pending.');
    },
    [addToast]
  );

  const deleteTask = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
      addToast('Task deleted.', 'info');
    },
    [addToast]
  );

  // -------------------------
  // SUBJECTS CRUD
  // -------------------------
  const addSubject = useCallback(
    (subjectInput) => {
      const name = (subjectInput.name || '').trim();
      if (!name) return { ok: false, error: 'Subject name is required.' };
      const newSubject = {
        id: generateId('sub'),
        name,
        description: (subjectInput.description || '').trim(),
        color: subjectInput.color || '#4f46e5',
        targetHours: Math.max(1, Number(subjectInput.targetHours) || 10),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, subjects: [...prev.subjects, newSubject] }));
      addToast(`Subject "${name}" added!`);
      return { ok: true, item: newSubject };
    },
    [addToast]
  );

  const updateSubject = useCallback(
    (id, updates) => {
      const name = updates.name !== undefined ? updates.name.trim() : undefined;
      if (name !== undefined && !name) {
        return { ok: false, error: 'Subject name cannot be empty.' };
      }
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id === id
            ? {
                ...s,
                ...updates,
                ...(name !== undefined ? { name } : {}),
                ...(updates.targetHours !== undefined
                  ? { targetHours: Math.max(1, Number(updates.targetHours) || 10) }
                  : {}),
              }
            : s
        ),
      }));
      addToast('Subject updated.');
      return { ok: true };
    },
    [addToast]
  );

  /**
   * Deletes a subject. mode can be:
   * - 'reassign': move linked tasks/sessions/timetable to reassignToId (or '' if unassigned)
   * - 'cascade': delete linked tasks/sessions/timetable along with the subject
   */
  const deleteSubject = useCallback(
    (id, { mode = 'reassign', reassignToId = '' } = {}) => {
      setState((prev) => {
        const nextSubjects = prev.subjects.filter((s) => s.id !== id);
        if (mode === 'cascade') {
          return {
            ...prev,
            subjects: nextSubjects,
            tasks: prev.tasks.filter((t) => t.subjectId !== id),
            studySessions: prev.studySessions.filter((s) => s.subjectId !== id),
            timetable: prev.timetable.filter((e) => e.subjectId !== id),
          };
        }
        return {
          ...prev,
          subjects: nextSubjects,
          tasks: prev.tasks.map((t) => (t.subjectId === id ? { ...t, subjectId: reassignToId } : t)),
          studySessions: prev.studySessions.map((s) =>
            s.subjectId === id ? { ...s, subjectId: reassignToId } : s
          ),
          timetable: prev.timetable.map((e) =>
            e.subjectId === id ? { ...e, subjectId: reassignToId } : e
          ),
        };
      });
      addToast(
        mode === 'cascade'
          ? 'Subject and linked records deleted.'
          : 'Subject deleted and linked items reassigned.',
        'info'
      );
    },
    [addToast]
  );

  // -------------------------
  // STUDY SESSIONS CRUD
  // -------------------------
  const addStudySession = useCallback(
    (sessionInput) => {
      if (!sessionInput.date) return { ok: false, error: 'Please choose a study date.' };
      if (!isValidTimeRange(sessionInput.startTime, sessionInput.endTime)) {
        return { ok: false, error: 'End time must be later than start time.' };
      }
      const newSession = {
        id: generateId('ses'),
        subjectId: sessionInput.subjectId || '',
        date: sessionInput.date,
        startTime: sessionInput.startTime,
        endTime: sessionInput.endTime,
        description: (sessionInput.description || '').trim(),
        completed: Boolean(sessionInput.completed),
      };
      setState((prev) => ({
        ...prev,
        studySessions: [...prev.studySessions, newSession],
      }));
      addToast('Study session scheduled!');
      return { ok: true, item: newSession };
    },
    [addToast]
  );

  const updateStudySession = useCallback(
    (id, updates) => {
      if (
        (updates.startTime !== undefined || updates.endTime !== undefined) &&
        !isValidTimeRange(updates.startTime, updates.endTime)
      ) {
        return { ok: false, error: 'End time must be later than start time.' };
      }
      setState((prev) => ({
        ...prev,
        studySessions: prev.studySessions.map((s) => (s.id === id ? { ...s, ...updates } : s)),
      }));
      addToast('Study session updated.');
      return { ok: true };
    },
    [addToast]
  );

  const toggleStudySessionCompleted = useCallback(
    (id) => {
      let nextCompleted = true;
      setState((prev) => ({
        ...prev,
        studySessions: prev.studySessions.map((s) => {
          if (s.id !== id) return s;
          nextCompleted = !s.completed;
          return { ...s, completed: nextCompleted };
        }),
      }));
      addToast(nextCompleted ? 'Session completed! Study hours updated.' : 'Session marked as planned.');
    },
    [addToast]
  );

  const deleteStudySession = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        studySessions: prev.studySessions.filter((s) => s.id !== id),
      }));
      addToast('Study session removed.', 'info');
    },
    [addToast]
  );

  // -------------------------
  // NOTES CRUD
  // -------------------------
  const addNote = useCallback(
    (noteInput) => {
      const title = (noteInput.title || '').trim();
      if (!title) return { ok: false, error: 'Note title is required.' };
      const today = getTodayISO();
      const newNote = {
        id: generateId('note'),
        title,
        content: noteInput.content || '',
        category: (noteInput.category || 'Lecture').trim() || 'Lecture',
        pinned: Boolean(noteInput.pinned),
        createdAt: today,
        updatedAt: today,
      };
      setState((prev) => ({ ...prev, notes: [newNote, ...prev.notes] }));
      addToast('Note created!');
      return { ok: true, item: newNote };
    },
    [addToast]
  );

  const updateNote = useCallback(
    (id, updates) => {
      const title = updates.title !== undefined ? updates.title.trim() : undefined;
      if (title !== undefined && !title) {
        return { ok: false, error: 'Note title cannot be empty.' };
      }
      setState((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === id
            ? {
                ...n,
                ...updates,
                ...(title !== undefined ? { title } : {}),
                updatedAt: getTodayISO(),
              }
            : n
        ),
      }));
      addToast('Note saved.');
      return { ok: true };
    },
    [addToast]
  );

  const togglePinNote = useCallback(
    (id) => {
      let pinnedState = false;
      setState((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => {
          if (n.id !== id) return n;
          pinnedState = !n.pinned;
          return { ...n, pinned: pinnedState };
        }),
      }));
      addToast(pinnedState ? 'Note pinned to top.' : 'Note unpinned.', 'info');
    },
    [addToast]
  );

  const deleteNote = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
      }));
      addToast('Note deleted.', 'info');
    },
    [addToast]
  );

  // -------------------------
  // TIMETABLE CRUD
  // -------------------------
  const addTimetableEntry = useCallback(
    (entryInput) => {
      if (!entryInput.day) return { ok: false, error: 'Please select a day.' };
      if (!isValidTimeRange(entryInput.startTime, entryInput.endTime)) {
        return { ok: false, error: 'End time must be later than start time.' };
      }
      const newEntry = {
        id: generateId('tt'),
        subjectId: entryInput.subjectId || '',
        day: entryInput.day,
        startTime: entryInput.startTime,
        endTime: entryInput.endTime,
        description: (entryInput.description || '').trim(),
      };
      setState((prev) => ({
        ...prev,
        timetable: [...prev.timetable, newEntry],
      }));
      addToast('Timetable slot added!');
      return { ok: true, item: newEntry };
    },
    [addToast]
  );

  const updateTimetableEntry = useCallback(
    (id, updates) => {
      if (
        (updates.startTime !== undefined || updates.endTime !== undefined) &&
        !isValidTimeRange(updates.startTime, updates.endTime)
      ) {
        return { ok: false, error: 'End time must be later than start time.' };
      }
      setState((prev) => ({
        ...prev,
        timetable: prev.timetable.map((e) => (e.id === id ? { ...e, ...updates } : e)),
      }));
      addToast('Timetable slot updated.');
      return { ok: true };
    },
    [addToast]
  );

  const deleteTimetableEntry = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        timetable: prev.timetable.filter((e) => e.id !== id),
      }));
      addToast('Timetable slot removed.', 'info');
    },
    [addToast]
  );

  // -------------------------
  // SETTINGS & DATA OPS
  // -------------------------
  const updateProfile = useCallback(
    (profileUpdates) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          profile: { ...prev.settings.profile, ...profileUpdates },
        },
      }));
      addToast('Profile updated!');
    },
    [addToast]
  );

  const updateNotificationPrefs = useCallback(
    (notifUpdates) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          notifications: { ...prev.settings.notifications, ...notifUpdates },
        },
      }));
      addToast('Notification preferences saved.');
    },
    [addToast]
  );

  const setTheme = useCallback((theme) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme: theme === 'dark' ? 'dark' : 'light' },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const exportData = useCallback(() => {
    exportAppDataToJSON(state);
    addToast('Data exported as JSON backup!');
  }, [state, addToast]);

  const importData = useCallback(
    (sanitizedData) => {
      setState(sanitizedData);
      setDismissedNotifs([]);
      addToast('Data imported successfully!');
    },
    [addToast]
  );

  const loadDemoData = useCallback(() => {
    const seed = createSeedData();
    setState((prev) => ({
      ...seed,
      settings: {
        ...seed.settings,
        theme: prev.settings.theme,
      },
    }));
    setDismissedNotifs([]);
    addToast('Sample demo data loaded!');
  }, [addToast]);

  const clearDemoData = useCallback(() => {
    setState((prev) => ({
      ...createEmptyData(),
      settings: {
        ...prev.settings,
        demoDataLoaded: false,
      },
    }));
    setDismissedNotifs([]);
    addToast('Workspace cleared. Start fresh!', 'info');
  }, [addToast]);

  const resetAllData = useCallback(() => {
    const empty = createEmptyData();
    setState(empty);
    setDismissedNotifs([]);
    addToast('All application data has been reset.', 'info');
  }, [addToast]);

  // -------------------------
  // NOTIFICATIONS
  // -------------------------
  const allNotifications = useMemo(
    () =>
      buildNotifications({
        tasks: state.tasks,
        studySessions: state.studySessions,
        subjects: state.subjects,
        settings: state.settings,
      }),
    [state.tasks, state.studySessions, state.subjects, state.settings]
  );

  const activeNotifications = useMemo(
    () => allNotifications.filter((n) => !dismissedNotifs.includes(n.id)),
    [allNotifications, dismissedNotifs]
  );

  const dismissNotification = useCallback((id) => {
    setDismissedNotifs((prev) => [...prev, id]);
  }, []);

  const dismissAllNotifications = useCallback(() => {
    setDismissedNotifs(allNotifications.map((n) => n.id));
  }, [allNotifications]);

  // -------------------------
  // DERIVED STATS
  // -------------------------
  const dashboardStats = useMemo(
    () => calculateDashboardStats(state.tasks, state.subjects, state.studySessions),
    [state.tasks, state.subjects, state.studySessions]
  );

  const subjectStats = useMemo(
    () => calculateSubjectStats(state.subjects, state.tasks, state.studySessions),
    [state.subjects, state.tasks, state.studySessions]
  );

  const subjectMap = useMemo(
    () => Object.fromEntries(state.subjects.map((s) => [s.id, s])),
    [state.subjects]
  );

  const value = useMemo(
    () => ({
      // Data
      subjects: state.subjects,
      tasks: state.tasks,
      studySessions: state.studySessions,
      notes: state.notes,
      timetable: state.timetable,
      settings: state.settings,
      subjectMap,
      dashboardStats,
      subjectStats,
      // Notifications
      notifications: activeNotifications,
      dismissNotification,
      dismissAllNotifications,
      // Search
      searchQuery,
      setSearchQuery,
      // Toasts
      toasts,
      addToast,
      removeToast,
      // Tasks
      addTask,
      updateTask,
      toggleTaskStatus,
      deleteTask,
      // Subjects
      addSubject,
      updateSubject,
      deleteSubject,
      // Study Sessions
      addStudySession,
      updateStudySession,
      toggleStudySessionCompleted,
      deleteStudySession,
      // Notes
      addNote,
      updateNote,
      togglePinNote,
      deleteNote,
      // Timetable
      addTimetableEntry,
      updateTimetableEntry,
      deleteTimetableEntry,
      // Settings & Storage
      updateProfile,
      updateNotificationPrefs,
      setTheme,
      toggleTheme,
      exportData,
      importData,
      loadDemoData,
      clearDemoData,
      resetAllData,
    }),
    [
      state,
      subjectMap,
      dashboardStats,
      subjectStats,
      activeNotifications,
      dismissNotification,
      dismissAllNotifications,
      searchQuery,
      toasts,
      addToast,
      removeToast,
      addTask,
      updateTask,
      toggleTaskStatus,
      deleteTask,
      addSubject,
      updateSubject,
      deleteSubject,
      addStudySession,
      updateStudySession,
      toggleStudySessionCompleted,
      deleteStudySession,
      addNote,
      updateNote,
      togglePinNote,
      deleteNote,
      addTimetableEntry,
      updateTimetableEntry,
      deleteTimetableEntry,
      updateProfile,
      updateNotificationPrefs,
      setTheme,
      toggleTheme,
      exportData,
      importData,
      loadDemoData,
      clearDemoData,
      resetAllData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
