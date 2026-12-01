// ============================================================
// CODE TO WAKE — Core Types
// ============================================================

// --------------- Alarm Types ---------------

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type ChallengeType =
  | 'mcq'
  | 'output_prediction'
  | 'code_puzzle'
  | 'dsa'
  | 'debugging'
  | 'system_design';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type ProgrammingLanguage = 'java' | 'javascript' | 'cpp' | 'python';

export type AlarmSound = 'default' | 'gentle' | 'intense' | 'digital' | 'classic';

export interface Alarm {
  id: string;
  time: string; // HH:MM format (24h)
  label: string;
  isEnabled: boolean;
  repeatDays: DayOfWeek[]; // Empty = one-time
  challengeType: ChallengeType;
  difficulty: Difficulty;
  preferredLanguage: ProgrammingLanguage;
  sound: AlarmSound;
  volume: number; // 0-100
  snoozeInterval: number; // minutes
  maxSnoozes: number;
  vibrationEnabled: boolean;
  gradualVolume: boolean; // fade-in
  dsaTopic?: string; // LeetCode topic slug, e.g. 'two-pointers'
  timeLimitMinutes?: number; // Time limit to solve, e.g. 20 minutes
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
}

// --------------- Challenge Types ---------------

export interface MCQQuestion {
  id: string;
  type: 'mcq';
  difficulty: Difficulty;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  tags: string[];
}

export interface OutputPredictionQuestion {
  id: string;
  type: 'output_prediction';
  difficulty: Difficulty;
  category: string;
  language: ProgrammingLanguage;
  question: string;
  code: string;
  expectedOutput: string;
  explanation: string;
  tags: string[];
}

export interface CodePuzzleQuestion {
  id: string;
  type: 'code_puzzle';
  difficulty: Difficulty;
  category: string;
  language: ProgrammingLanguage;
  question: string;
  codeTemplate: string; // Code with __BLANK__ placeholders
  solution: string; // Complete code
  testCases: TestCase[];
  hints: string[];
  tags: string[];
}

export interface DSAQuestion {
  id: string;
  type: 'dsa';
  difficulty: Difficulty;
  category: string;
  title: string;
  description: string;
  constraints?: string[];
  examples?: { input: string; output: string; explanation?: string }[];
  starterCode?: Record<ProgrammingLanguage, string>;
  testCases?: TestCase[];
  tags: string[];
  frontendQuestionId?: string;
  titleSlug?: string;
  leetcodeUrl?: string;
  topic?: string;
  timeLimitMinutes?: number;
}

export interface DebuggingQuestion {
  id: string;
  type: 'debugging';
  difficulty: Difficulty;
  category: string;
  language: ProgrammingLanguage;
  question: string;
  buggyCode: string;
  fixedCode: string;
  testCases: TestCase[];
  bugDescription: string;
  hints: string[];
  tags: string[];
}

export interface SystemDesignQuestion {
  id: string;
  type: 'system_design';
  difficulty: Difficulty;
  category: string;
  question: string;
  scenario: string;
  requiredConcepts: string[]; // Keywords that should appear in answer
  sampleAnswer: string;
  tags: string[];
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

export type Question =
  | MCQQuestion
  | OutputPredictionQuestion
  | CodePuzzleQuestion
  | DSAQuestion
  | DebuggingQuestion
  | SystemDesignQuestion;

// --------------- Code Execution ---------------

export interface CodeExecutionRequest {
  language: ProgrammingLanguage;
  code: string;
  stdin?: string;
}

export interface CodeExecutionResponse {
  success: boolean;
  stdout: string;
  stderr: string;
  exitCode: number;
  executionTime: number; // ms
  memoryUsage: number; // bytes
}

// --------------- User Progress ---------------

export interface UserStats {
  totalAlarmsDismissed: number;
  totalChallengesSolved: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string; // ISO date
  challengeHistory: ChallengeAttempt[];
  categoryStats: Record<string, CategoryStat>;
}

export interface ChallengeAttempt {
  questionId: string;
  challengeType: ChallengeType;
  difficulty: Difficulty;
  solved: boolean;
  timeTaken: number; // seconds
  attemptedAt: string; // ISO date
  usedFallback: boolean;
}

export interface CategoryStat {
  totalAttempted: number;
  totalSolved: number;
  averageTime: number; // seconds
}

// --------------- Focus Shield / App Blocker ---------------

export interface BlockedApp {
  id: string;
  packageName: string;
  appName: string;
  icon: string;
  isEnabled: boolean;
  dailyLimitMinutes: number; // e.g. 30 minutes
  cooldownHours: number; // e.g. 4 hours
  earnedTimeMinutes: number; // e.g. 20 minutes unlocked per LeetCode solve
  currentUsageMinutes: number; // calculated today
  dsaTopic: string; // e.g. 'two-pointers'
  dsaDifficulty: Difficulty; // e.g. 'medium'
  lastLockedAt?: string; // ISO date
  lockUntil?: string; // ISO date when cooldown ends
  tempUnlockUntil?: string; // ISO date when temporary earned pass expires
}

// --------------- Navigation ---------------

export type RootStackParamList = {
  Home: undefined;
  AddAlarm: { alarmId?: string };
  AlarmRinging: { alarmId: string };
  Challenge: {
    alarmId: string;
    challengeType: ChallengeType;
    difficulty: Difficulty;
    dsaTopic?: string;
    timeLimitMinutes?: number;
  };
  Stats: undefined;
  Settings: undefined;
  FocusShield: undefined;
  AppLockChallenge: { appId: string };
};
