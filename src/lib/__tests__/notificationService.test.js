// ==============================================
// TEST: Notification Service
// ==============================================
import assert from 'assert';
import { 
  countConsecutiveMissedCheckIns,
  getNotificationDecision,
  getReturnMessage
} from '../notificationService.js';

console.log('Running Notification Service Tests...');

// Mock Student
const student = { dailyLogs: [] };

// 1. Array is empty
student.dailyLogs = [];
assert.strictEqual(countConsecutiveMissedCheckIns(student), 0, 'New student missed = 0');

// 2. Active student
student.dailyLogs = [
  { date: '2024-04-05', checkIn: { study_blocks: true } },
  { date: '2024-04-06', checkIn: { followed_plan: true } }
];
assert.strictEqual(countConsecutiveMissedCheckIns(student), 0, 'Active student missed = 0');

// 3. One day missed
student.dailyLogs = [
  { date: '2024-04-05', checkIn: { study_blocks: true } },
  { date: '2024-04-06', checkIn: { study_blocks: false, test_attempted: false } } // empty checkIn
];
assert.strictEqual(countConsecutiveMissedCheckIns(student), 1, 'Missed 1 day');

// 4. Over three days missed
student.dailyLogs = [
  { date: '2024-04-03', checkIn: { study_blocks: true } },
  { date: '2024-04-04', checkIn: { study_blocks: false } }, // missed
  { date: '2024-04-05', checkIn: { study_blocks: false } }, // missed
  { date: '2024-04-06', checkIn: { study_blocks: false } }  // missed
];
assert.strictEqual(countConsecutiveMissedCheckIns(student), 3, 'Missed 3 days');

// Testing Decision Logic directly on the constructed student (which has 3 missed days currently):
let decision = getNotificationDecision(student);
assert.strictEqual(decision.notifyStudent, false);
assert.strictEqual(decision.flagAdmin, true);
assert.strictEqual(decision.priority, 'high');

student.dailyLogs = [
  { date: '2024-04-05', checkIn: { study_blocks: true } },
  { date: '2024-04-06', checkIn: { study_blocks: true } }
];
decision = getNotificationDecision(student);
assert.strictEqual(decision.notifyStudent, true);
assert.strictEqual(decision.flagAdmin, false);

// Testing return message
assert.strictEqual(getReturnMessage(1, null), null); // <=1 day => null
assert.strictEqual(getReturnMessage(2, null), "Welcome back. Let's pick up where we left off."); // >1 day, no recovery days
assert.strictEqual(getReturnMessage(2, 2), "Welcome back. Your 7-day average can recover with 2 strong days. Start now."); 
assert.strictEqual(getReturnMessage(2, 1), "Welcome back. Your 7-day average can recover with 1 strong day. Start now.");

console.log('✅ Notification Service Tests Passed');
