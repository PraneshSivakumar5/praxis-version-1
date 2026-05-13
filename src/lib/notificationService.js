// ==============================================
// PRAXIS — Notification Service
// ==============================================

/**
 * Calculates the number of consecutive missed check-ins for a student
 * leading up to today (or their last active date).
 *
 * A day is considered "missed" if there is no log entry for that date,
 * or if a log exists but no check-in fields were actually true
 * (assuming empty logs mean no activity).
 *
 * @param {import('./types').Student} student
 * @returns {number}
 */
export function countConsecutiveMissedCheckIns(student) {
  if (!student || !student.dailyLogs || student.dailyLogs.length === 0) {
    return 0; // New student, hasn't started yet
  }

  // Sort logs descending by date
  const sortedLogs = [...student.dailyLogs].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let missed = 0;

  for (const log of sortedLogs) {
    // Check if the checkIn has any activity
    const hasActivity = log.checkIn && (
      log.checkIn.study_blocks ||
      log.checkIn.planned_material ||
      log.checkIn.wake_discipline ||
      log.checkIn.followed_plan ||
      log.checkIn.phone_discipline ||
      log.checkIn.test_attempted
    );

    if (hasActivity) {
      // Stopped counting as soon as we hit an active day
      break;
    } else {
      missed++;
    }
  }

  return missed;
}

/**
 * Notification silence protocol engine.
 * Determines whether a student should be notified, or if it should
 * be escalated to an administrator based on missed check-ins.
 *
 * Rules:
 *  0 missed   → notifyStudent: true (daily reminder)
 *  1 missed   → notifyStudent: false (grace period)
 *  2 missed   → flagAdmin: true (warning)
 *  3+ missed  → flagAdmin: true, high priority (intervention needed)
 *
 * @param {import('./types').Student} student
 * @returns {import('./types').NotificationDecision}
 */
export function getNotificationDecision(student) {
  const missedDays = countConsecutiveMissedCheckIns(student);

  if (missedDays === 0) {
    return {
      notifyStudent: true,
      type: 'daily_reminder',
      flagAdmin: false,
    };
  }
  if (missedDays === 1) {
    return {
      notifyStudent: false,
      flagAdmin: false,
    };
  }
  if (missedDays === 2) {
    return {
      notifyStudent: false,
      flagAdmin: true,
      adminMessage: 'Two consecutive missed check-ins',
      priority: 'normal',
    };
  }

  // missedDays >= 3
  return {
    notifyStudent: false,
    flagAdmin: true,
    adminMessage: 'Extended absence — recommend personal outreach',
    priority: 'high',
  };
}

/**
 * Generates a contextual welcome-back message based on recovery estimates.
 *
 * @param {number} missedDays
 * @param {number|null} daysToRecover
 * @returns {string|null}
 */
export function getReturnMessage(missedDays, daysToRecover) {
  if (missedDays <= 1) return null;

  // If we don't have a recovery estimate (e.g. gap wasn't large enough), just a nice welcome back.
  if (!daysToRecover) {
    return 'Welcome back. Let\'s pick up where we left off.';
  }

  return `Welcome back. Your 7-day average can recover with ${daysToRecover} strong day${daysToRecover > 1 ? 's' : ''}. Start now.`;
}
