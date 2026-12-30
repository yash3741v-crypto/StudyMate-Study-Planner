import { createEmptyData, createSeedData } from './seedData';
import { isValidTimeRange } from './dateUtils';

export const STORAGE_KEY = 'studymate_app_data_v1';
export const SCHEMA_VERSION = 1;

export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function isObject(val) {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

/**
 * Normalizes and sanitizes loaded data so corrupted or partial LocalStorage
 * entries never crash the UI.
 */
export function sanitizeAppData(raw) {
  const empty = createEmptyData();
  if (!isObject(raw)) return empty;

  const subjects = Array.isArray(raw.subjects)
    ? raw.subjects
        .filter((s) => isObject(s) && typeof s.id === 'string' && typeof s.name === 'string')
        .map((s) => ({
          id: s.id,
          name: s.name.trim(),
          description: typeof s.description === 'string' ? s.description : '',
          color: typeof s.color === 'string' ? s.color : '#4f46e5',
          targetHours: Number(s.targetHours) > 0 ? Number(s.targetHours) : 10,
          createdAt: typeof s.createdAt === 'string' ? s.createdAt : new Date().toISOString(),
        }))
    : [];

  const validPriorities = new Set(['Low', 'Medium', 'High']);
  const validStatuses = new Set(['Pending', 'In Progress', 'Completed']);

  const tasks = Array.isArray(raw.tasks)
    ? raw.tasks
        .filter((t) => isObject(t) && typeof t.id === 'string' && typeof t.title === 'string')
        .map((t) => ({
          id: t.id,
          title: t.title.trim(),
          description: typeof t.description === 'string' ? t.description : '',
          subjectId: typeof t.subjectId === 'string' ? t.subjectId : '',
          dueDate: typeof t.dueDate === 'string' ? t.dueDate.slice(0, 10) : '',
          priority: validPriorities.has(t.priority) ? t.priority : 'Medium',
          status: validStatuses.has(t.status) ? t.status : 'Pending',
          createdAt: typeof t.createdAt === 'string' ? t.createdAt : new Date().toISOString(),
        }))
    : [];

  const studySessions = Array.isArray(raw.studySessions)
    ? raw.studySessions
        .filter(
          (s) =>
            isObject(s) &&
            typeof s.id === 'string' &&
            typeof s.date === 'string' &&
            isValidTimeRange(s.startTime, s.endTime)
        )
        .map((s) => ({
          id: s.id,
          subjectId: typeof s.subjectId === 'string' ? s.subjectId : '',
          date: s.date.slice(0, 10),
          startTime: s.startTime,
          endTime: s.endTime,
          description: typeof s.description === 'string' ? s.description : '',
          completed: Boolean(s.completed),
        }))
    : [];

  const notes = Array.isArray(raw.notes)
    ? raw.notes
        .filter((n) => isObject(n) && typeof n.id === 'string' && typeof n.title === 'string')
        .map((n) => ({
          id: n.id,
          title: n.title.trim(),
          content: typeof n.content === 'string' ? n.content : '',
          category: typeof n.category === 'string' && n.category.trim() ? n.category.trim() : 'General',
          pinned: Boolean(n.pinned),
          createdAt: typeof n.createdAt === 'string' ? n.createdAt : new Date().toISOString().slice(0, 10),
          updatedAt: typeof n.updatedAt === 'string' ? n.updatedAt : new Date().toISOString().slice(0, 10),
        }))
    : [];

  const validDays = new Set([
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ]);

  const timetable = Array.isArray(raw.timetable)
    ? raw.timetable
        .filter(
          (e) =>
            isObject(e) &&
            typeof e.id === 'string' &&
            validDays.has(e.day) &&
            isValidTimeRange(e.startTime, e.endTime)
        )
        .map((e) => ({
          id: e.id,
          subjectId: typeof e.subjectId === 'string' ? e.subjectId : '',
          day: e.day,
          startTime: e.startTime,
          endTime: e.endTime,
          description: typeof e.description === 'string' ? e.description : '',
        }))
    : [];

  const rawSettings = isObject(raw.settings) ? raw.settings : {};
  const rawProfile = isObject(rawSettings.profile) ? rawSettings.profile : {};
  const rawNotifications = isObject(rawSettings.notifications) ? rawSettings.notifications : {};

  const settings = {
    profile: {
      name: typeof rawProfile.name === 'string' && rawProfile.name.trim() ? rawProfile.name.trim() : 'Student',
      email: typeof rawProfile.email === 'string' ? rawProfile.email : '',
      major: typeof rawProfile.major === 'string' ? rawProfile.major : '',
      semester: typeof rawProfile.semester === 'string' ? rawProfile.semester : '',
      dailyGoalHours: Number(rawProfile.dailyGoalHours) > 0 ? Number(rawProfile.dailyGoalHours) : 4,
      bio: typeof rawProfile.bio === 'string' ? rawProfile.bio : '',
    },
    theme: rawSettings.theme === 'dark' ? 'dark' : 'light',
    notifications: {
      dueTodayAlerts: rawNotifications.dueTodayAlerts !== false,
      overdueAlerts: rawNotifications.overdueAlerts !== false,
      upcomingDeadlines: rawNotifications.upcomingDeadlines !== false,
      sessionReminders: rawNotifications.sessionReminders !== false,
    },
    demoDataLoaded: Boolean(rawSettings.demoDataLoaded),
  };

  return { subjects, tasks, studySessions, notes, timetable, settings };
}

/**
 * Loads app data from LocalStorage. Seeds sample demo data ONLY when no
 * prior StudyMate key exists. Corrupted JSON falls back safely to empty state.
 */
export function loadAppData() {
  try {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (serialized === null) {
      const seed = createSeedData();
      saveAppData(seed);
      return { data: seed, recovered: false, isFirstRun: true };
    }
    const parsed = JSON.parse(serialized);
    const payload = isObject(parsed) && isObject(parsed.data) ? parsed.data : parsed;
    return { data: sanitizeAppData(payload), recovered: false, isFirstRun: false };
  } catch (err) {
    console.error('Failed to read LocalStorage data; falling back safely:', err);
    return { data: createEmptyData(), recovered: true, isFirstRun: false };
  }
}

export function saveAppData(data) {
  try {
    const wrapped = {
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wrapped));
    return { ok: true };
  } catch (err) {
    console.error('Failed to save LocalStorage data:', err);
    return { ok: false, error: err?.message || 'Storage quota exceeded or unavailable.' };
  }
}

export function exportAppDataToJSON(data) {
  const wrapped = {
    app: 'StudyMate – Student Study Planner',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
  const blob = new Blob([JSON.stringify(wrapped, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `studymate-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Validates and parses an imported JSON string.
 * Returns { valid: true, data } or { valid: false, error }.
 */
export function validateImportJSON(jsonText) {
  try {
    const parsed = JSON.parse(jsonText);
    if (!isObject(parsed)) {
      return { valid: false, error: 'Invalid file format: expected a JSON object.' };
    }
    const payload = isObject(parsed.data) ? parsed.data : parsed;
    const requiredArrays = ['subjects', 'tasks', 'studySessions', 'notes', 'timetable'];
    const hasAtLeastOneKey = requiredArrays.some((k) => Array.isArray(payload[k]));
    if (!hasAtLeastOneKey) {
      return {
        valid: false,
        error:
          'This JSON file does not appear to be a valid StudyMate backup (missing tasks, subjects, studySessions, notes, or timetable arrays).',
      };
    }
    const sanitized = sanitizeAppData(payload);
    return {
      valid: true,
      data: sanitized,
      summary: {
        subjects: sanitized.subjects.length,
        tasks: sanitized.tasks.length,
        studySessions: sanitized.studySessions.length,
        notes: sanitized.notes.length,
        timetable: sanitized.timetable.length,
      },
    };
  } catch (err) {
    return { valid: false, error: `Could not parse JSON: ${err.message}` };
  }
}
