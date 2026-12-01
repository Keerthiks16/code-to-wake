// ============================================================
// CODE TO WAKE — Utility Functions
// ============================================================
import { Alarm, DayOfWeek, ChallengeType, Difficulty } from '../types';

/**
 * Generate a unique ID using timestamp + random string.
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Format time string (HH:MM) to display format.
 */
export function formatTime(time: string, use24h: boolean = false): { hours: string; minutes: string; period?: string } {
  const [h, m] = time.split(':').map(Number);

  if (use24h) {
    return {
      hours: h.toString().padStart(2, '0'),
      minutes: m.toString().padStart(2, '0'),
    };
  }

  const period = h >= 12 ? 'PM' : 'AM';
  const displayHours = h === 0 ? 12 : h > 12 ? h - 12 : h;

  return {
    hours: displayHours.toString().padStart(2, '0'),
    minutes: m.toString().padStart(2, '0'),
    period,
  };
}

/**
 * Get time remaining until alarm fires.
 */
export function getTimeUntilAlarm(alarmTime: string, repeatDays: DayOfWeek[]): string {
  const now = new Date();
  const [hours, minutes] = alarmTime.split(':').map(Number);

  let target = new Date();
  target.setHours(hours, minutes, 0, 0);

  // If time has passed today, move to tomorrow
  if (target <= now) {
    target.setDate(target.getDate() + 1);
  }

  // If repeat days are set, find the next matching day
  if (repeatDays.length > 0) {
    const dayMap: Record<DayOfWeek, number> = {
      Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
    };
    const targetDayNumbers = repeatDays.map((d) => dayMap[d]);

    let found = false;
    for (let i = 0; i < 7; i++) {
      const checkDay = (target.getDay() + i) % 7;
      if (targetDayNumbers.includes(checkDay)) {
        target.setDate(target.getDate() + i);
        found = true;
        break;
      }
    }
  }

  const diff = target.getTime() - now.getTime();
  const totalMinutes = Math.floor(diff / (1000 * 60));
  const diffHours = Math.floor(totalMinutes / 60);
  const diffMinutes = totalMinutes % 60;

  if (diffHours === 0) {
    return `${diffMinutes}m`;
  }

  if (diffHours < 24) {
    return `${diffHours}h ${diffMinutes}m`;
  }

  const days = Math.floor(diffHours / 24);
  const remainingHours = diffHours % 24;
  return `${days}d ${remainingHours}h`;
}

/**
 * Get next trigger Date object for an alarm.
 */
export function getNextAlarmDate(alarmTime: string, repeatDays: DayOfWeek[]): Date {
  const now = new Date();
  const [hours, minutes] = alarmTime.split(':').map(Number);

  let target = new Date();
  target.setHours(hours, minutes, 0, 0);

  // If time has already passed today, move to tomorrow
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }

  // If repeat days are set, find the next matching day
  if (repeatDays.length > 0) {
    const dayMap: Record<DayOfWeek, number> = {
      Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
    };
    const targetDayNumbers = repeatDays.map((d) => dayMap[d]);

    for (let i = 0; i < 7; i++) {
      const checkDay = (target.getDay() + i) % 7;
      if (targetDayNumbers.includes(checkDay)) {
        target.setDate(target.getDate() + i);
        break;
      }
    }
  }

  return target;
}

/**
 * Create a default alarm.
 */
export function createDefaultAlarm(): Alarm {
  const now = new Date();
  const hours = (now.getHours() + 1) % 24;

  return {
    id: generateId(),
    time: `${hours.toString().padStart(2, '0')}:00`,
    label: 'Wake Up & Code',
    isEnabled: true,
    repeatDays: [],
    challengeType: 'mcq',
    difficulty: 'easy',
    preferredLanguage: 'javascript',
    sound: 'default',
    volume: 80,
    snoozeInterval: 5,
    maxSnoozes: 3,
    vibrationEnabled: true,
    gradualVolume: true,
    dsaTopic: 'two-pointers',
    timeLimitMinutes: 20,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Get day abbreviation labels.
 */
export function getDayLabel(days: DayOfWeek[]): string {
  if (days.length === 0) return 'Once';
  if (days.length === 7) return 'Every day';

  const weekdays: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const weekends: DayOfWeek[] = ['Sat', 'Sun'];

  if (weekdays.every((d) => days.includes(d)) && days.length === 5) return 'Weekdays';
  if (weekends.every((d) => days.includes(d)) && days.length === 2) return 'Weekends';

  return days.join(', ');
}

/**
 * Check if a challenge type requires internet (code execution).
 */
export function requiresInternet(type: ChallengeType): boolean {
  return ['code_puzzle', 'debugging'].includes(type);
}

/**
 * Get a motivational quote for after solving a challenge.
 */
export function getMotivationalQuote(): string {
  const quotes = [
    "🔥 Code before coffee. You're a machine!",
    "💪 Another bug squashed before breakfast!",
    "🧠 Your brain is warmed up and ready to conquer!",
    "⚡ First compile of the day — let's go!",
    "🎯 Sharp mind, sharp code. Great start!",
    "🚀 You just leveled up before most people hit snooze!",
    "💡 Problem solved. Day conquered. Keep pushing!",
    "🏆 Champions code before they caffeinate!",
    "🌅 Sunrise + Solved. What a combo!",
    "✅ One down, infinite to learn. You've got this!",
    "🔑 Consistency is the key. You unlocked another day!",
    "🧩 Puzzle master! Your future self thanks you.",
  ];
  return quotes[Math.floor(Math.random() * quotes.length)];
}

/**
 * Evaluate system design answer using keyword matching.
 * Returns a score from 0-100 based on how many required concepts were mentioned.
 */
export function evaluateSystemDesign(
  answer: string,
  requiredConcepts: string[]
): { score: number; matched: string[]; missed: string[] } {
  const normalizedAnswer = answer.toLowerCase();
  const matched: string[] = [];
  const missed: string[] = [];

  for (const concept of requiredConcepts) {
    if (normalizedAnswer.includes(concept.toLowerCase())) {
      matched.push(concept);
    } else {
      missed.push(concept);
    }
  }

  const score = Math.round((matched.length / requiredConcepts.length) * 100);
  return { score, matched, missed };
}
