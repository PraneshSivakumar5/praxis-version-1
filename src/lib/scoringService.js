// ==============================================
// PRAXIS — Scoring Service
// ==============================================
// Pure functions for discipline score computation.
// No side effects, no React dependencies, no DOM access.
// See types.ts for interface definitions.

/**
 * Default category weights for binary scoring.
 * @type {{ study: number, syllabus: number, behavioral: number, test: number }}
 */
export const DEFAULT_WEIGHTS = {
  study: 0.40,
  syllabus: 0.20,
  behavioral: 0.25,
  test: 0.15,
};

/**
 * Compute the arithmetic mean of a numeric array.
 * Returns 0 for empty or nullish input.
 * @param {number[]} arr
 * @returns {number}
 */
export function average(arr) {
  if (!arr || arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

/**
 * Compute a daily discipline score from a binary check-in input.
 *
 * Mapping:
 *   study_blocks      → study      (0.40)
 *   planned_material   → syllabus   (0.20)
 *   wake_discipline }
 *   followed_plan   }  → behavioral (0.25, split evenly across 3 items)
 *   phone_discipline}
 *   test_attempted     → test       (0.15)
 *
 * @param {{ study_blocks: boolean, planned_material: boolean, wake_discipline: boolean, followed_plan: boolean, phone_discipline: boolean, test_attempted: boolean }} checkIn
 * @param {{ study: number, syllabus: number, behavioral: number, test: number }} [weights]
 * @returns {number} Integer score 0–100
 */
export function computeDailyScoreFromBinary(checkIn, weights = DEFAULT_WEIGHTS) {
  if (!checkIn) return 0;

  let score = 0;

  // Study block (single boolean → full weight)
  if (checkIn.study_blocks) score += weights.study * 100;

  // Syllabus / planned material (single boolean → full weight)
  if (checkIn.planned_material) score += weights.syllabus * 100;

  // Behavioral (3 items, averaged)
  const behavioralItems = [
    checkIn.wake_discipline,
    checkIn.followed_plan,
    checkIn.phone_discipline,
  ];
  const behavioralScore = behavioralItems.filter(Boolean).length / behavioralItems.length;
  score += weights.behavioral * behavioralScore * 100;

  // Test attempted (single boolean → full weight)
  if (checkIn.test_attempted) score += weights.test * 100;

  return Math.round(score);
}

/**
 * Compute the weighted rolling score from an array of daily logs.
 *
 * Formula: (0.40 × avg7d) + (0.35 × avg30d) + (0.25 × avgAll)
 * Floor: 20 (a student never drops below 20).
 *
 * @param {{ disciplineScore: number }[]} dailyLogs - Ordered oldest → newest
 * @returns {number} Integer score, minimum 20
 */
export function computeRollingScore(dailyLogs) {
  if (!dailyLogs || dailyLogs.length === 0) return 20; // Floor

  const scores = dailyLogs.map((l) => l.disciplineScore);
  const avg7d = average(scores.slice(-7));
  const avg30d = average(scores.slice(-30));
  const avgAll = average(scores);

  const raw = 0.4 * avg7d + 0.35 * avg30d + 0.25 * avgAll;
  return Math.max(Math.round(raw), 20); // Floor of 20
}

/**
 * Compute trend direction by comparing the current window average
 * against the previous window average.
 *
 * Delta thresholds: >2 = improving, <-2 = declining, else stable.
 *
 * @param {{ disciplineScore: number }[]} dailyLogs - Ordered oldest → newest
 * @param {number} [windowDays=7]
 * @returns {{ direction: 'improving'|'stable'|'declining', arrow: string, color: string }}
 */
export function computeTrend(dailyLogs, windowDays = 7) {
  if (!dailyLogs || dailyLogs.length < windowDays * 2) {
    return { direction: 'stable', arrow: '→', color: '#64748B' };
  }

  const scores = dailyLogs.map((l) => l.disciplineScore);
  const current = average(scores.slice(-windowDays));
  const previous = average(scores.slice(-windowDays * 2, -windowDays));
  const delta = current - previous;

  if (delta > 2) return { direction: 'improving', arrow: '↑', color: '#16A34A' };
  if (delta < -2) return { direction: 'declining', arrow: '↓', color: '#DC2626' };
  return { direction: 'stable', arrow: '→', color: '#64748B' };
}

/**
 * Estimate how many "strong" days a student needs to restore their
 * 7-day average back toward their 30-day average.
 *
 * Returns null if the gap is small (<10 points).
 * Caps at 5 days.
 *
 * @param {number} avg7d
 * @param {number} avg30d
 * @returns {number|null}
 */
export function computeRecoveryDays(avg7d, avg30d) {
  const gap = avg30d - avg7d;
  if (gap < 10) return null; // No recovery needed
  return Math.min(Math.ceil(gap / 15), 5); // Cap at 5 days
}

/**
 * Convenience: compute all derived student fields from their daily logs.
 * Returns an object with rollingScore, avg7d, avg30d, trend7d, trend30d,
 * trendArrow, trendColor, and recoveryDays.
 *
 * @param {{ disciplineScore: number }[]} dailyLogs - Ordered oldest → newest
 * @returns {object}
 */
export function computeStudentScoreFields(dailyLogs) {
  const scores = (dailyLogs || []).map((l) => l.disciplineScore);
  const avg7d = Math.round(average(scores.slice(-7)));
  const avg30d = Math.round(average(scores.slice(-30)));

  const rollingScore = computeRollingScore(dailyLogs);
  const trend7d = computeTrend(dailyLogs, 7);
  const trend30d = computeTrend(dailyLogs, 15); // 30-day trend uses 15-day windows

  return {
    rollingScore,
    avg7d,
    avg30d,
    trend7d: trend7d.direction,
    trend30d: trend30d.direction,
    trendArrow: trend7d.arrow,
    trendColor: trend7d.color,
    recoveryDays: computeRecoveryDays(avg7d, avg30d),
  };
}
