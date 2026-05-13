// ==============================================
// TEST: Scoring Service
// ==============================================
import assert from 'assert';
import { 
  computeDailyScoreFromBinary, 
  computeRollingScore, 
  computeTrend, 
  computeRecoveryDays, 
  average 
} from '../scoringService.js';

console.log('Running Scoring Service Tests...');

// 1. average
assert.strictEqual(average([]), 0, 'Average of empty array is 0');
assert.strictEqual(average([10, 20, 30]), 20, 'Average matches');

// 2. computeDailyScoreFromBinary
let score = computeDailyScoreFromBinary({
  study_blocks: true, planned_material: false, wake_discipline: false, followed_plan: false, phone_discipline: false, test_attempted: false
});
assert.strictEqual(score, 40, 'Study blocks = 40');

score = computeDailyScoreFromBinary({
  study_blocks: false, planned_material: true, wake_discipline: false, followed_plan: false, phone_discipline: false, test_attempted: false
});
assert.strictEqual(score, 20, 'Planned material = 20');

score = computeDailyScoreFromBinary({
  study_blocks: false, planned_material: false, wake_discipline: true, followed_plan: true, phone_discipline: true, test_attempted: false
});
assert.strictEqual(score, 25, 'All behavioral = 25');

score = computeDailyScoreFromBinary({
  study_blocks: false, planned_material: false, wake_discipline: true, followed_plan: false, phone_discipline: false, test_attempted: false
});
assert.strictEqual(score, Math.round(25 / 3), 'One behavioral = 8');

score = computeDailyScoreFromBinary({
  study_blocks: true, planned_material: true, wake_discipline: true, followed_plan: true, phone_discipline: true, test_attempted: true
});
assert.strictEqual(score, 100, 'Perfect day = 100');

score = computeDailyScoreFromBinary({
  study_blocks: false, planned_material: false, wake_discipline: false, followed_plan: false, phone_discipline: false, test_attempted: false
});
assert.strictEqual(score, 0, 'No activity = 0');

// 3. computeRollingScore
assert.strictEqual(computeRollingScore([]), 20, 'Floor is 20 for no logs');
assert.strictEqual(computeRollingScore([{ disciplineScore: 0 }]), 20, 'Floor is 20 for bad logs');

let logs = new Array(30).fill({ disciplineScore: 100 });
assert.strictEqual(computeRollingScore(logs), 100, 'Perfect 30 days = 100');

// (0.4 * 50) + (0.35 * 70) + (0.25 * 80) = 20 + 24.5 + 20 = 64.5 -> 65
logs = [
  ...new Array(10).fill({ disciplineScore: 100 }), // oldest (avgAll will be higher)
  ...new Array(13).fill({ disciplineScore: 80 }),
  ...new Array(7).fill({ disciplineScore: 50 })    // newest 7 (avg7d = 50)
];
// avg7=50, avg30= (10*100 + 13*80 + 7*50)/30 = 2390/30 = 79.66, avgAll=79.66
// raw = 0.4*50 + 0.35*79.66 + 0.25*79.66 = 20 + 27.88 + 19.91 = 67.8 -> 68
assert.strictEqual(computeRollingScore(logs), 68, 'Weighted rolling calculation');

// 4. computeTrend
// stable (needs windowDays * 2 logs, defaults to 7)
assert.strictEqual(computeTrend([]).direction, 'stable', 'Not enough logs = stable');

// improving
logs = [
  ...new Array(7).fill({ disciplineScore: 50 }), // previous
  ...new Array(7).fill({ disciplineScore: 60 })  // current
];
assert.strictEqual(computeTrend(logs).direction, 'improving', 'Improving trend');

// declining
logs = [
  ...new Array(7).fill({ disciplineScore: 80 }), // previous
  ...new Array(7).fill({ disciplineScore: 40 })  // current
];
assert.strictEqual(computeTrend(logs).direction, 'declining', 'Declining trend');

// stable
logs = [
  ...new Array(7).fill({ disciplineScore: 50 }),
  ...new Array(7).fill({ disciplineScore: 51 }) 
];
assert.strictEqual(computeTrend(logs).direction, 'stable', 'Stable trend');

// 5. computeRecoveryDays
assert.strictEqual(computeRecoveryDays(80, 80), null, 'No recovery needed');
assert.strictEqual(computeRecoveryDays(80, 85), null, 'Gap < 10, no recovery');
assert.strictEqual(computeRecoveryDays(50, 80), 2, 'Gap 30 -> 30/15 = 2 days');
assert.strictEqual(computeRecoveryDays(20, 100), 5, 'Gap 80 -> cap at 5 days');

console.log('✅ Scoring Service Tests Passed');
