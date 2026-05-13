// ==============================================
// PRAXIS — TypeScript Interfaces & Type Definitions
// ==============================================
// This file serves as the canonical type reference for the Praxis scoring engine.
// The project currently uses JavaScript; these interfaces document the data model
// and will be used when the codebase migrates to TypeScript.

// ---- Daily Check-In (Binary Format) ----

export interface DailyCheckInInput {
  study_blocks: boolean;
  planned_material: boolean;
  wake_discipline: boolean;
  followed_plan: boolean;
  phone_discipline: boolean;
  test_attempted: boolean;
}

// ---- Daily Log ----

export interface DailyLog {
  date: string;                        // ISO date string (YYYY-MM-DD)
  checkIn: DailyCheckInInput;          // New binary format
  disciplineScore: number;             // Computed from checkIn via scoring service

  // Legacy fields — retained for historical data backward compatibility
  studyHours?: number;
  tasksCompleted?: number;
  tasksTotal?: number;
  revisionsDone?: number;
  revisionsTotal?: number;
  mood?: string;
  notes?: string;
}

// ---- Trend Types ----

export type TrendDirection = 'improving' | 'stable' | 'declining';

export interface TrendResult {
  direction: TrendDirection;
  arrow: string;   // '↑' | '↓' | '→'
  color: string;   // '#16A34A' | '#DC2626' | '#64748B'
}

// ---- Student ----

export interface Student {
  id: string;
  name: string;
  batchId: string;
  email?: string;
  phone?: string;

  // ---- New scoring fields (primary) ----
  rollingScore: number;                // Weighted rolling average (floor: 20)
  trend7d: TrendDirection;
  trend30d: TrendDirection;
  trendArrow: string;                  // '↑' | '↓' | '→'
  trendColor: string;                  // '#16A34A' | '#DC2626' | '#64748B'
  avg7d: number;
  avg30d: number;

  // ---- Admin-only fields (never exposed to student API) ----
  lastReviewedAt?: Date;
  lastReviewedBy?: string;             // Admin ID

  // ---- Deprecated (backward compat — DO NOT DELETE) ----
  /** @deprecated Use rollingScore instead. Kept for backward compatibility; stop using in UI. */
  streakDays: number;

  // ---- Associated data ----
  dailyLogs: DailyLog[];
  recoveryDays?: number | null;        // null if no recovery needed
}

// ---- Notification Decision ----

export interface NotificationDecision {
  notifyStudent: boolean;
  type?: string;
  flagAdmin: boolean;
  adminMessage?: string;
  priority?: 'normal' | 'high';
}

// ---- Batch Configuration ----

export interface BatchConfig {
  batchId: string;
  disciplines: {
    id: string;
    label: string;
    weight: number;
    category: 'study' | 'behavioral' | 'syllabus' | 'test';
    isActive: boolean;
  }[];
  checkInWindow: {
    startTime: string;                 // e.g. '06:00'
    endTime: string;                   // e.g. '22:00'
  };
  weeklyReviewDay: number;             // 0 = Sunday, 1 = Monday, etc.
}

// ---- Category Weights (default config) ----

export interface CategoryWeights {
  study: number;
  syllabus: number;
  behavioral: number;
  test: number;
}
