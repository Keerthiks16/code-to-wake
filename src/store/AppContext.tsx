// ============================================================
// CODE TO WAKE — Alarm Store (React Context + AsyncStorage)
// ============================================================
import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { SafeStorage } from '../utils/storage';
import { Alarm, UserStats, ChallengeAttempt } from '../types';
import { generateId } from '../utils/helpers';
import { AlarmScheduler } from '../utils/alarmScheduler';

// --------------- State Shape ---------------
interface AppState {
  alarms: Alarm[];
  userStats: UserStats;
  isLoading: boolean;
  activeAlarmId: string | null; // Currently ringing alarm
}

const initialStats: UserStats = {
  totalAlarmsDismissed: 0,
  totalChallengesSolved: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: '',
  challengeHistory: [],
  categoryStats: {},
};

const initialState: AppState = {
  alarms: [],
  userStats: initialStats,
  isLoading: true,
  activeAlarmId: null,
};

// --------------- Actions ---------------
type Action =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'LOAD_DATA'; payload: { alarms: Alarm[]; userStats: UserStats } }
  | { type: 'ADD_ALARM'; payload: Alarm }
  | { type: 'UPDATE_ALARM'; payload: Alarm }
  | { type: 'DELETE_ALARM'; payload: string }
  | { type: 'TOGGLE_ALARM'; payload: string }
  | { type: 'SET_ACTIVE_ALARM'; payload: string | null }
  | { type: 'RECORD_ATTEMPT'; payload: ChallengeAttempt }
  | { type: 'INCREMENT_DISMISSED' };

// --------------- Reducer ---------------
function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'LOAD_DATA':
      return {
        ...state,
        alarms: action.payload.alarms,
        userStats: action.payload.userStats,
        isLoading: false,
      };

    case 'ADD_ALARM':
      return { ...state, alarms: [...state.alarms, action.payload] };

    case 'UPDATE_ALARM':
      return {
        ...state,
        alarms: state.alarms.map((a) =>
          a.id === action.payload.id ? action.payload : a
        ),
      };

    case 'DELETE_ALARM':
      return {
        ...state,
        alarms: state.alarms.filter((a) => a.id !== action.payload),
      };

    case 'TOGGLE_ALARM':
      return {
        ...state,
        alarms: state.alarms.map((a) =>
          a.id === action.payload ? { ...a, isEnabled: !a.isEnabled } : a
        ),
      };

    case 'SET_ACTIVE_ALARM':
      return { ...state, activeAlarmId: action.payload };

    case 'RECORD_ATTEMPT': {
      const attempt = action.payload;
      const today = new Date().toISOString().split('T')[0];
      const lastActive = state.userStats.lastActiveDate;
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

      let newStreak = state.userStats.currentStreak;
      if (lastActive === yesterday) {
        newStreak += 1;
      } else if (lastActive !== today) {
        newStreak = 1;
      }

      const catKey = attempt.challengeType;
      const existingCat = state.userStats.categoryStats[catKey] || {
        totalAttempted: 0,
        totalSolved: 0,
        averageTime: 0,
      };

      return {
        ...state,
        userStats: {
          ...state.userStats,
          totalChallengesSolved: attempt.solved
            ? state.userStats.totalChallengesSolved + 1
            : state.userStats.totalChallengesSolved,
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, state.userStats.longestStreak),
          lastActiveDate: today,
          challengeHistory: [attempt, ...state.userStats.challengeHistory].slice(0, 100),
          categoryStats: {
            ...state.userStats.categoryStats,
            [catKey]: {
              totalAttempted: existingCat.totalAttempted + 1,
              totalSolved: attempt.solved
                ? existingCat.totalSolved + 1
                : existingCat.totalSolved,
              averageTime:
                (existingCat.averageTime * existingCat.totalAttempted +
                  attempt.timeTaken) /
                (existingCat.totalAttempted + 1),
            },
          },
        },
      };
    }

    case 'INCREMENT_DISMISSED':
      return {
        ...state,
        userStats: {
          ...state.userStats,
          totalAlarmsDismissed: state.userStats.totalAlarmsDismissed + 1,
        },
      };

    default:
      return state;
  }
}

// --------------- Storage Keys ---------------
const STORAGE_KEYS = {
  ALARMS: '@code_to_wake_alarms',
  STATS: '@code_to_wake_stats',
};

// --------------- Context ---------------
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  addAlarm: (alarm: Alarm) => Promise<void>;
  updateAlarm: (alarm: Alarm) => Promise<void>;
  deleteAlarm: (id: string) => Promise<void>;
  toggleAlarm: (id: string) => Promise<void>;
  setActiveAlarm: (id: string | null) => void;
  recordAttempt: (attempt: ChallengeAttempt) => Promise<void>;
  dismissAlarm: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

// --------------- Provider ---------------
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const triggeredRef = React.useRef<Set<string>>(new Set());

  // Load data from AsyncStorage on mount
  useEffect(() => {
    loadData();
  }, []);

  // Persist data whenever alarms or stats change
  useEffect(() => {
    if (!state.isLoading) {
      persistData();
    }
  }, [state.alarms, state.userStats]);

  // Real-time Alarm Monitor: Checks every second if current HH:MM matches any enabled alarm
  useEffect(() => {
    if (state.isLoading) return;

    const timer = setInterval(() => {
      if (state.activeAlarmId) return;

      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const currentTimeStr = `${hours}:${minutes}`;

      const dayMap: Record<number, any> = {
        0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat'
      };
      const todayLabel = dayMap[now.getDay()];
      const minuteKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}_${currentTimeStr}`;

      for (const alarm of state.alarms) {
        if (!alarm.isEnabled) continue;

        const dayMatches = alarm.repeatDays.length === 0 || alarm.repeatDays.includes(todayLabel);

        if (dayMatches && alarm.time === currentTimeStr) {
          const triggerKey = `${alarm.id}_${minuteKey}`;
          if (!triggeredRef.current.has(triggerKey)) {
            triggeredRef.current.add(triggerKey);
            dispatch({ type: 'SET_ACTIVE_ALARM', payload: alarm.id });
            break;
          }
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [state.alarms, state.activeAlarmId, state.isLoading]);

  async function loadData() {
    try {
      const [alarmsJson, statsJson] = await Promise.all([
        SafeStorage.getItem(STORAGE_KEYS.ALARMS),
        SafeStorage.getItem(STORAGE_KEYS.STATS),
      ]);

      const alarms: Alarm[] = alarmsJson ? JSON.parse(alarmsJson) : [];
      const userStats = statsJson ? JSON.parse(statsJson) : initialStats;

      dispatch({ type: 'LOAD_DATA', payload: { alarms, userStats } });
      // Sync active alarms with native Android OS AlarmManager
      await AlarmScheduler.syncAllAlarms(alarms);
    } catch (error) {
      console.error('Failed to load data:', error);
      dispatch({ type: 'LOAD_DATA', payload: { alarms: [], userStats: initialStats } });
    }
  }

  async function persistData() {
    try {
      await Promise.all([
        SafeStorage.setItem(STORAGE_KEYS.ALARMS, JSON.stringify(state.alarms)),
        SafeStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(state.userStats)),
      ]);
    } catch (error) {
      console.error('Failed to persist data:', error);
    }
  }

  async function addAlarm(alarm: Alarm) {
    dispatch({ type: 'ADD_ALARM', payload: alarm });
    if (alarm.isEnabled) {
      await AlarmScheduler.scheduleAlarm(alarm);
    }
  }

  async function updateAlarm(alarm: Alarm) {
    const updated = { ...alarm, updatedAt: new Date().toISOString() };
    dispatch({ type: 'UPDATE_ALARM', payload: updated });
    if (updated.isEnabled) {
      await AlarmScheduler.scheduleAlarm(updated);
    } else {
      await AlarmScheduler.cancelAlarm(updated.id);
    }
  }

  async function deleteAlarm(id: string) {
    dispatch({ type: 'DELETE_ALARM', payload: id });
    await AlarmScheduler.cancelAlarm(id);
  }

  async function toggleAlarm(id: string) {
    const target = state.alarms.find((a) => a.id === id);
    dispatch({ type: 'TOGGLE_ALARM', payload: id });
    if (target) {
      const willBeEnabled = !target.isEnabled;
      if (willBeEnabled) {
        await AlarmScheduler.scheduleAlarm({ ...target, isEnabled: true });
      } else {
        await AlarmScheduler.cancelAlarm(target.id);
      }
    }
  }

  function setActiveAlarm(id: string | null) {
    dispatch({ type: 'SET_ACTIVE_ALARM', payload: id });
  }

  async function recordAttempt(attempt: ChallengeAttempt) {
    dispatch({ type: 'RECORD_ATTEMPT', payload: attempt });
  }

  async function dismissAlarm() {
    if (state.activeAlarmId) {
      const active = state.alarms.find((a) => a.id === state.activeAlarmId);
      if (active) {
        await AlarmScheduler.cancelAlarm(active.id);
        if (active.repeatDays.length === 0) {
          dispatch({ type: 'TOGGLE_ALARM', payload: active.id });
        } else {
          // If repeat days are set, re-schedule for the next scheduled occurrence
          await AlarmScheduler.scheduleAlarm(active);
        }
      }
    }
    dispatch({ type: 'INCREMENT_DISMISSED' });
    dispatch({ type: 'SET_ACTIVE_ALARM', payload: null });
  }

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        addAlarm,
        updateAlarm,
        deleteAlarm,
        toggleAlarm,
        setActiveAlarm,
        recordAttempt,
        dismissAlarm,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// --------------- Hook ---------------
export function useAppStore() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
}
