export const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const SHORT_DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Formats a Date object as local YYYY-MM-DD (avoids UTC offset shifts).
 */
export function toLocalISO(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO() {
  return toLocalISO(new Date());
}

/**
 * Parses YYYY-MM-DD safely as a local midnight Date object.
 */
export function parseLocalDate(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return null;
  const parts = isoStr.slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function addDaysISO(isoStr, days) {
  const d = parseLocalDate(isoStr) || new Date();
  d.setDate(d.getDate() + days);
  return toLocalISO(d);
}

export function isToday(isoStr) {
  if (!isoStr) return false;
  return isoStr.slice(0, 10) === getTodayISO();
}

export function isOverdue(isoStr) {
  if (!isoStr) return false;
  return isoStr.slice(0, 10) < getTodayISO();
}

export function isUpcoming(isoStr, withinDays = 30) {
  if (!isoStr) return false;
  const target = isoStr.slice(0, 10);
  const today = getTodayISO();
  if (target < today) return false;
  if (withinDays == null) return target >= today;
  const limit = addDaysISO(today, withinDays);
  return target >= today && target <= limit;
}

export function isFutureDate(isoStr) {
  if (!isoStr) return false;
  return isoStr.slice(0, 10) > getTodayISO();
}

/**
 * Returns the Monday Date for the week containing the given date.
 */
export function getWeekStart(date = new Date()) {
  const d = date instanceof Date ? new Date(date.getFullYear(), date.getMonth(), date.getDate()) : parseLocalDate(date);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

/**
 * Returns array of 7 objects { dayName, shortName, iso, date } for Monday..Sunday.
 */
export function getWeekDates(referenceDate = new Date()) {
  const start = getWeekStart(referenceDate);
  return DAY_NAMES.map((dayName, idx) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + idx);
    return {
      dayName,
      shortName: SHORT_DAY_NAMES[idx],
      iso: toLocalISO(d),
      date: d,
    };
  });
}

export function getDayNameFromISO(isoStr) {
  const d = parseLocalDate(isoStr);
  if (!d) return '';
  const jsDay = d.getDay(); // 0=Sun
  return DAY_NAMES[jsDay === 0 ? 6 : jsDay - 1];
}

export function formatReadableDate(isoStr, options = {}) {
  const d = parseLocalDate(isoStr) || (isoStr ? new Date(isoStr) : null);
  if (!d || Number.isNaN(d.getTime())) return 'No date';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(options.includeYear ? { year: 'numeric' } : {}),
    ...(options.includeWeekday ? { weekday: 'short' } : {}),
  });
}

export function formatLongDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getRelativeDayLabel(isoStr) {
  if (!isoStr) return 'No due date';
  const target = parseLocalDate(isoStr);
  const today = parseLocalDate(getTodayISO());
  if (!target || !today) return formatReadableDate(isoStr);
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays < -1) return `${Math.abs(diffDays)}d overdue`;
  if (diffDays <= 7) return `In ${diffDays}d`;
  return formatReadableDate(isoStr);
}

/**
 * Converts HH:mm string to total minutes from midnight.
 */
export function minutesFromTime(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return NaN;
  const [h, m] = timeStr.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return NaN;
  if (h < 0 || h > 23 || m < 0 || m > 59) return NaN;
  return h * 60 + m;
}

/**
 * Returns session duration in decimal hours (rounded to 2 decimals).
 */
export function getDurationHours(startTime, endTime) {
  const start = minutesFromTime(startTime);
  const end = minutesFromTime(endTime);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  return Math.round(((end - start) / 60) * 100) / 100;
}

export function isValidTimeRange(startTime, endTime) {
  const start = minutesFromTime(startTime);
  const end = minutesFromTime(endTime);
  return !Number.isNaN(start) && !Number.isNaN(end) && end > start;
}

export function formatTime12h(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return '';
  const [h, m] = timeStr.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatHours(hours) {
  const val = Number(hours) || 0;
  if (val === 0) return '0h';
  if (Number.isInteger(val)) return `${val}h`;
  return `${Number(val.toFixed(1))}h`;
}

export function getMonthLabel(date) {
  return date.toLocaleDateString('en-US', { month: 'short' });
}

export function getLastNDaysISO(n = 14) {
  const today = getTodayISO();
  const result = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    result.push(addDaysISO(today, -i));
  }
  return result;
}
