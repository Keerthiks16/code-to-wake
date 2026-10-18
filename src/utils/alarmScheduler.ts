// ============================================================
// CODE TO WAKE — Native Android Alarm Scheduler Service
// Powered by @notifee/react-native with AlarmManager & Full-Screen Intent
// ============================================================
import notifee, {
  TriggerType,
  AndroidImportance,
  AndroidCategory,
  AlarmType,
  TimestampTrigger,
} from '@notifee/react-native';
import { Alarm } from '../types';
import { getNextAlarmDate } from './helpers';

const ALARM_CHANNEL_ID = 'codetowake_alarms_v2';

export const AlarmScheduler = {
  /**
   * Request notification & exact alarm permissions on Android.
   */
  async requestPermissions() {
    try {
      await notifee.requestPermission();
    } catch (err) {
      console.warn('[AlarmScheduler] Failed to request permissions:', err);
    }
  },

  /**
   * Initialize high-priority alarm notification channel with custom sound.
   */
  async initChannel() {
    try {
      await notifee.createChannel({
        id: ALARM_CHANNEL_ID,
        name: 'Critical Code Alarms',
        importance: AndroidImportance.HIGH,
        sound: 'alarm_default',
        vibration: true,
        vibrationPattern: [300, 500, 300, 500],
        bypassDnd: true,
      });
    } catch (err) {
      console.warn('[AlarmScheduler] Failed to create channel:', err);
    }
  },

  /**
   * Schedule an alarm using Android OS AlarmManager.setAlarmClock()
   * This guarantees execution even when app is killed or device is in deep Doze.
   */
  async scheduleAlarm(alarm: Alarm) {
    if (!alarm.isEnabled) {
      await this.cancelAlarm(alarm.id);
      return;
    }

    try {
      await this.requestPermissions();
      await this.initChannel();

      // Calculate next trigger date
      const nextDate = getNextAlarmDate(alarm.time, alarm.repeatDays);
      const timestamp = nextDate.getTime();

      // Cancel any previous trigger with this ID
      await this.cancelAlarm(alarm.id);

      // Create Alarm Clock trigger (highest Android OS priority)
      const trigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp,
        alarmManager: {
          type: AlarmType.SET_ALARM_CLOCK,
        },
      };

      const soundName = alarm.sound ? `alarm_${alarm.sound}` : 'alarm_default';

      await notifee.createTriggerNotification(
        {
          id: alarm.id,
          title: `🚨 ${alarm.label || 'Code to Wake'}`,
          body: `Solve your ${alarm.challengeType.toUpperCase()} challenge to silence the alarm!`,
          data: {
            alarmId: alarm.id,
            challengeType: alarm.challengeType,
            difficulty: alarm.difficulty,
          },
          android: {
            channelId: ALARM_CHANNEL_ID,
            importance: AndroidImportance.HIGH,
            category: AndroidCategory.ALARM,
            sound: soundName,
            loopSound: true,
            ongoing: true,
            autoCancel: false,
            // Full-screen intent brings app to foreground over lockscreen
            fullScreenAction: {
              id: 'default',
            },
            pressAction: {
              id: 'default',
            },
            actions: [
              {
                title: '⚡ Wake Up & Solve',
                pressAction: {
                  id: 'solve',
                  launchActivity: 'default',
                },
              },
            ],
          },
        },
        trigger
      );

      console.log(`[AlarmScheduler] Scheduled alarm ${alarm.id} for ${nextDate.toLocaleString()}`);
    } catch (err) {
      console.warn('[AlarmScheduler] Error scheduling alarm:', err);
    }
  },

  /**
   * Cancel an alarm from Android OS AlarmManager.
   */
  async cancelAlarm(alarmId: string) {
    try {
      await notifee.cancelTriggerNotification(alarmId);
      await notifee.cancelNotification(alarmId);
      console.log(`[AlarmScheduler] Canceled alarm ${alarmId}`);
    } catch (err) {
      console.warn('[AlarmScheduler] Error canceling alarm:', err);
    }
  },

  /**
   * Sync all user alarms with the Android OS AlarmManager.
   */
  async syncAllAlarms(alarms: Alarm[]) {
    try {
      for (const alarm of alarms) {
        if (alarm.isEnabled) {
          await this.scheduleAlarm(alarm);
        } else {
          await this.cancelAlarm(alarm.id);
        }
      }
    } catch (err) {
      console.warn('[AlarmScheduler] Error syncing alarms:', err);
    }
  },
};
