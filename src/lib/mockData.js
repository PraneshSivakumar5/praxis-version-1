// ==============================================
// PRAXIS — Mock Data
// ==============================================
import { computeStudentScoreFields } from './scoringService.js';

// Helper to generate dates relative to today
function getPastDateString(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split('T')[0];
}

/**
 * Helper to generate a daily log
 */
function createLog(daysAgo, isMissed = false, profile = 'steady') {
  const date = getPastDateString(daysAgo);

  // If missed, everything is false
  if (isMissed) {
    return {
      date,
      checkIn: { study_blocks: false, planned_material: false, wake_discipline: false, followed_plan: false, phone_discipline: false, test_attempted: false },
      disciplineScore: 20 // The floor
    };
  }

  // Build binary choices based on profile
  let checkIn = {
    study_blocks: false,
    planned_material: false,
    wake_discipline: false,
    followed_plan: false,
    phone_discipline: false,
    test_attempted: false
  };

  if (profile === 'elite') {
    checkIn = { study_blocks: true, planned_material: true, wake_discipline: true, followed_plan: true, phone_discipline: Math.random() > 0.2, test_attempted: daysAgo % 7 === 0 };
  } else if (profile === 'steady') {
    checkIn = { study_blocks: true, planned_material: Math.random() > 0.3, wake_discipline: Math.random() > 0.4, followed_plan: true, phone_discipline: Math.random() > 0.5, test_attempted: daysAgo % 7 === 0 };
  } else if (profile === 'declining') {
    checkIn = { study_blocks: Math.random() > 0.5, planned_material: false, wake_discipline: false, followed_plan: Math.random() > 0.5, phone_discipline: false, test_attempted: false };
  } else if (profile === 'inconsistent') {
    checkIn = { study_blocks: Math.random() > 0.5, planned_material: Math.random() > 0.5, wake_discipline: Math.random() > 0.5, followed_plan: Math.random() > 0.5, phone_discipline: Math.random() > 0.5, test_attempted: false };
  }

  // Inline compute score to keep mock data generation independent of the actual scoring service internal loop
  let score = 0;
  if (checkIn.study_blocks) score += 40;
  if (checkIn.planned_material) score += 20;
  
  const behavioralItems = [checkIn.wake_discipline, checkIn.followed_plan, checkIn.phone_discipline];
  const behavioralScore = behavioralItems.filter(Boolean).length / 3;
  score += 25 * behavioralScore;
  
  if (checkIn.test_attempted) score += 15;
  
  return { date, checkIn, disciplineScore: Math.round(score) || 20 };
}

/**
 * Generate logs for a student
 */
function generateLogs(numLogs, profile, missedDaysAtEnd = 0, decliningStartAt = 0) {
  const logs = [];
  
  // Create from oldest to newest
  for (let i = numLogs; i >= 1; i--) {
    let currentProfile = profile;
    
    // Switch to declining if needed
    if (decliningStartAt > 0 && i <= decliningStartAt) {
      currentProfile = 'declining';
    }

    // Missed days at the very end
    if (i <= missedDaysAtEnd) {
      logs.push(createLog(i - 1, true, currentProfile));
    } else {
      logs.push(createLog(i - 1, false, currentProfile));
    }
  }

  return logs;
}

// ----------------------------------------------
// Students
// ----------------------------------------------

const rawStudents = [
  {
    id: 's_001',
    name: 'Anjali Sharma',
    batchId: 'tnpsc_g1_2024',
    email: 'anjali.s@example.com',
    streakDays: 45, // legacy field
    dailyLogs: generateLogs(45, 'elite'),
  },
  {
    id: 's_002',
    name: 'Vikram Singh',
    batchId: 'tnpsc_g1_2024',
    email: 'vikram.s@example.com',
    streakDays: 20,
    dailyLogs: generateLogs(30, 'steady'),
  },
  {
    id: 's_003',
    name: 'Rahul Dravid',
    batchId: 'upsc_2025',
    email: 'rahul.d@example.com',
    streakDays: 0,
    // Was steady, declining for the last 15 days, missed last 3 days
    dailyLogs: generateLogs(30, 'steady', 3, 15),
  },
  {
    id: 's_004',
    name: 'Priya Rajan',
    batchId: 'tnpsc_g2_2024',
    email: 'priya.r@example.com',
    streakDays: 0,
    // Missed last 1 day
    dailyLogs: generateLogs(20, 'inconsistent', 1),
  },
  {
    id: 's_005',
    name: 'Karthik Natarajan',
    batchId: 'upsc_2025',
    email: 'karthik.n@example.com',
    streakDays: 0,
    // New student, only 3 days
    dailyLogs: generateLogs(3, 'steady'),
  },
  {
    id: 's_006',
    name: 'Deepa Krishnan',
    batchId: 'tnpsc_g1_2024',
    email: 'deepa.k@example.com',
    streakDays: 0,
    // recovering: declining, then steady recently
    dailyLogs: [
       ...generateLogs(20, 'declining').map((l, i) => ({ ...l, date: getPastDateString(25 - i)})),
       ...generateLogs(5, 'elite').map((l, i) => ({ ...l, date: getPastDateString(5 - i)}))
    ],
  }
];

// Append computed fields (rollingScore, trends, etc.)
export const mockStudents = rawStudents.map(student => {
  const computed = computeStudentScoreFields(student.dailyLogs);
  return {
    ...student,
    ...computed
  };
});
