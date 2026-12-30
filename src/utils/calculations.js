import {
  addDaysISO,
  formatReadableDate,
  getDurationHours,
  getLastNDaysISO,
  getMonthLabel,
  getTodayISO,
  getWeekDates,
  isOverdue,
  isToday,
} from './dateUtils';

export function calculateDashboardStats(tasks, subjects, studySessions) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const pendingTasks = tasks.filter((t) => t.status !== 'Completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const overdueTasks = tasks.filter((t) => t.status !== 'Completed' && isOverdue(t.dueDate)).length;
  const totalSubjects = subjects.length;

  const studyHours = studySessions
    .filter((s) => s.completed)
    .reduce((sum, s) => sum + getDurationHours(s.startTime, s.endTime), 0);

  const plannedHours = studySessions.reduce(
    (sum, s) => sum + getDurationHours(s.startTime, s.endTime),
    0
  );

  const completionPercentage = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    overdueTasks,
    totalSubjects,
    studyHours: Math.round(studyHours * 10) / 10,
    plannedHours: Math.round(plannedHours * 10) / 10,
    completionPercentage,
  };
}

export function calculateSubjectStats(subjects, tasks, studySessions) {
  return subjects.map((subject) => {
    const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
    const totalTasks = subjectTasks.length;
    const completedTasks = subjectTasks.filter((t) => t.status === 'Completed').length;
    const pendingTasks = totalTasks - completedTasks;

    const subjectSessions = studySessions.filter((s) => s.subjectId === subject.id);
    const studyHours = subjectSessions
      .filter((s) => s.completed)
      .reduce((sum, s) => sum + getDurationHours(s.startTime, s.endTime), 0);
    const plannedHours = subjectSessions.reduce(
      (sum, s) => sum + getDurationHours(s.startTime, s.endTime),
      0
    );

    const taskProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : null;
    const targetHours = Number(subject.targetHours) || 0;
    const hoursProgress = targetHours > 0 ? Math.min(100, Math.round((studyHours / targetHours) * 100)) : null;

    let progress = 0;
    if (taskProgress !== null && hoursProgress !== null) {
      progress = Math.round(taskProgress * 0.6 + hoursProgress * 0.4);
    } else if (taskProgress !== null) {
      progress = taskProgress;
    } else if (hoursProgress !== null) {
      progress = hoursProgress;
    }

    return {
      ...subject,
      totalTasks,
      completedTasks,
      pendingTasks,
      studyHours: Math.round(studyHours * 10) / 10,
      plannedHours: Math.round(plannedHours * 10) / 10,
      taskProgress: taskProgress ?? 0,
      hoursProgress: hoursProgress ?? 0,
      progress,
      sessionCount: subjectSessions.length,
    };
  });
}

export function calculateWeeklyActivity(studySessions, referenceDate = new Date()) {
  const weekDates = getWeekDates(referenceDate);
  return weekDates.map(({ shortName, dayName, iso }) => {
    const daySessions = studySessions.filter((s) => s.date === iso);
    const completed = daySessions
      .filter((s) => s.completed)
      .reduce((sum, s) => sum + getDurationHours(s.startTime, s.endTime), 0);
    const planned = daySessions
      .filter((s) => !s.completed)
      .reduce((sum, s) => sum + getDurationHours(s.startTime, s.endTime), 0);
    const total = completed + planned;

    return {
      day: shortName,
      fullDay: dayName,
      date: iso,
      completed: Math.round(completed * 10) / 10,
      planned: Math.round(planned * 10) / 10,
      hours: Math.round(total * 10) / 10,
      isToday: isToday(iso),
    };
  });
}

export function calculateMonthlyStudyHours(studySessions, monthCount = 6) {
  const now = new Date();
  const buckets = [];
  for (let i = monthCount - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    buckets.push({
      key,
      month: getMonthLabel(d),
      completed: 0,
      planned: 0,
      hours: 0,
    });
  }

  studySessions.forEach((s) => {
    if (!s.date) return;
    const key = s.date.slice(0, 7);
    const bucket = buckets.find((b) => b.key === key);
    if (!bucket) return;
    const dur = getDurationHours(s.startTime, s.endTime);
    if (s.completed) {
      bucket.completed += dur;
    } else {
      bucket.planned += dur;
    }
    bucket.hours += dur;
  });

  return buckets.map((b) => ({
    ...b,
    completed: Math.round(b.completed * 10) / 10,
    planned: Math.round(b.planned * 10) / 10,
    hours: Math.round(b.hours * 10) / 10,
  }));
}

export function calculateDailyActivity(studySessions, tasks, days = 14) {
  const isoList = getLastNDaysISO(days);
  return isoList.map((iso) => {
    const hours = studySessions
      .filter((s) => s.date === iso && s.completed)
      .reduce((sum, s) => sum + getDurationHours(s.startTime, s.endTime), 0);
    const completedTasks = tasks.filter(
      (t) => t.status === 'Completed' && t.dueDate === iso
    ).length;
    return {
      date: iso,
      label: formatReadableDate(iso),
      hours: Math.round(hours * 10) / 10,
      tasks: completedTasks,
    };
  });
}

export function calculateStudyConsistency(studySessions) {
  const completedDates = new Set(
    studySessions.filter((s) => s.completed && s.date).map((s) => s.date.slice(0, 10))
  );

  // Current streak ending today (or yesterday if nothing logged yet today)
  let streak = 0;
  let cursor = getTodayISO();
  if (!completedDates.has(cursor)) {
    cursor = addDaysISO(cursor, -1);
  }
  while (completedDates.has(cursor)) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
  }

  // Active days in last 30 days
  const last30 = getLastNDaysISO(30);
  const activeDaysLast30 = last30.filter((iso) => completedDates.has(iso)).length;
  const consistencyPercent = Math.round((activeDaysLast30 / 30) * 100);

  // Weekly total hours
  const weekly = calculateWeeklyActivity(studySessions);
  const weeklyHours = Math.round(weekly.reduce((sum, d) => sum + d.completed, 0) * 10) / 10;

  return {
    currentStreak: streak,
    activeDaysLast30,
    consistencyPercent,
    totalActiveDays: completedDates.size,
    weeklyHours,
  };
}

export function buildNotifications({ tasks, studySessions, subjects, settings }) {
  const prefs = settings?.notifications || {};
  const today = getTodayISO();
  const nextThree = addDaysISO(today, 3);
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const items = [];

  if (prefs.overdueAlerts !== false) {
    tasks
      .filter((t) => t.status !== 'Completed' && isOverdue(t.dueDate))
      .forEach((t) => {
        items.push({
          id: `overdue-${t.id}`,
          type: 'overdue',
          title: `Overdue: ${t.title}`,
          subtitle: `${subjectMap.get(t.subjectId)?.name || 'General'} · Due ${formatReadableDate(t.dueDate)}`,
          route: '/tasks',
          severity: 'high',
        });
      });
  }

  if (prefs.dueTodayAlerts !== false) {
    tasks
      .filter((t) => t.status !== 'Completed' && t.dueDate === today)
      .forEach((t) => {
        items.push({
          id: `today-${t.id}`,
          type: 'due-today',
          title: `Due today: ${t.title}`,
          subtitle: `${subjectMap.get(t.subjectId)?.name || 'General'} · ${t.priority} priority`,
          route: '/tasks',
          severity: t.priority === 'High' ? 'high' : 'medium',
        });
      });
  }

  if (prefs.sessionReminders !== false) {
    studySessions
      .filter((s) => !s.completed && s.date === today)
      .forEach((s) => {
        items.push({
          id: `session-${s.id}`,
          type: 'session',
          title: `Study session: ${subjectMap.get(s.subjectId)?.name || 'Self Study'}`,
          subtitle: `Today · ${s.startTime} – ${s.endTime}`,
          route: '/planner',
          severity: 'info',
        });
      });
  }

  if (prefs.upcomingDeadlines !== false) {
    tasks
      .filter(
        (t) =>
          t.status !== 'Completed' &&
          t.dueDate > today &&
          t.dueDate <= nextThree &&
          t.priority === 'High'
      )
      .forEach((t) => {
        items.push({
          id: `upcoming-${t.id}`,
          type: 'upcoming',
          title: `Upcoming deadline: ${t.title}`,
          subtitle: `${subjectMap.get(t.subjectId)?.name || 'General'} · Due ${formatReadableDate(t.dueDate)}`,
          route: '/tasks',
          severity: 'medium',
        });
      });
  }

  return items;
}
