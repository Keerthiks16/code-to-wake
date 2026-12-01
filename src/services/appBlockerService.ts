// ============================================================
// CODE TO WAKE — Focus Shield / App Blocker Service
// ============================================================
import { NativeModules, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlockedApp } from '../types';

const { UsageStatsModule } = NativeModules;
const STORAGE_KEY = '@code_to_wake_blocked_apps';

export const DEFAULT_BLOCKED_APPS: BlockedApp[] = [
  {
    id: 'app-instagram',
    packageName: 'com.instagram.android',
    appName: 'Instagram',
    icon: '📸',
    isEnabled: true,
    dailyLimitMinutes: 30,
    cooldownHours: 4,
    earnedTimeMinutes: 20,
    currentUsageMinutes: 0,
    dsaTopic: 'two-pointers',
    dsaDifficulty: 'medium',
  },
  {
    id: 'app-youtube',
    packageName: 'com.google.android.youtube',
    appName: 'YouTube',
    icon: '▶️',
    isEnabled: false,
    dailyLimitMinutes: 45,
    cooldownHours: 3,
    earnedTimeMinutes: 20,
    currentUsageMinutes: 0,
    dsaTopic: 'sliding-window',
    dsaDifficulty: 'medium',
  },
  {
    id: 'app-twitter',
    packageName: 'com.twitter.android',
    appName: 'X / Twitter',
    icon: '🐦',
    isEnabled: false,
    dailyLimitMinutes: 25,
    cooldownHours: 4,
    earnedTimeMinutes: 15,
    currentUsageMinutes: 0,
    dsaTopic: 'binary-search',
    dsaDifficulty: 'easy',
  },
  {
    id: 'app-reddit',
    packageName: 'com.reddit.frontpage',
    appName: 'Reddit',
    icon: '🤖',
    isEnabled: false,
    dailyLimitMinutes: 30,
    cooldownHours: 4,
    earnedTimeMinutes: 20,
    currentUsageMinutes: 0,
    dsaTopic: 'array',
    dsaDifficulty: 'medium',
  },
];

export class AppBlockerService {
  /**
   * Check if Android Usage Stats access is granted
   */
  static async hasUsagePermission(): Promise<boolean> {
    if (Platform.OS !== 'android' || !UsageStatsModule) return false;
    try {
      return await UsageStatsModule.hasUsageStatsPermission();
    } catch {
      return false;
    }
  }

  /**
   * Open Android system settings to grant Usage Access
   */
  static async requestUsagePermission(): Promise<void> {
    if (Platform.OS !== 'android' || !UsageStatsModule) return;
    try {
      UsageStatsModule.requestUsageStatsPermission();
    } catch (err) {
      console.warn('Failed to open usage access settings:', err);
    }
  }

  /**
   * Check if Android Display Over Other Apps permission is granted
   */
  static async hasOverlayPermission(): Promise<boolean> {
    if (Platform.OS !== 'android' || !UsageStatsModule) return false;
    try {
      return await UsageStatsModule.hasOverlayPermission();
    } catch {
      return false;
    }
  }

  /**
   * Open Android system settings to grant Overlay permission
   */
  static async requestOverlayPermission(): Promise<void> {
    if (Platform.OS !== 'android' || !UsageStatsModule) return;
    try {
      UsageStatsModule.requestOverlayPermission();
    } catch (err) {
      console.warn('Failed to open overlay settings:', err);
    }
  }

  /**
   * Check if Android Accessibility Service is enabled for real-time app blocking
   */
  static async hasAccessibilityPermission(): Promise<boolean> {
    if (Platform.OS !== 'android' || !UsageStatsModule) return false;
    try {
      return await UsageStatsModule.isAccessibilityEnabled();
    } catch {
      return false;
    }
  }

  /**
   * Open Android Accessibility Settings to enable Code to Wake App Blocker
   */
  static async requestAccessibilityPermission(): Promise<void> {
    if (Platform.OS !== 'android' || !UsageStatsModule) return;
    try {
      UsageStatsModule.requestAccessibilityPermission();
    } catch (err) {
      console.warn('Failed to open accessibility settings:', err);
    }
  }

  /**
   * Check if app was launched via accessibility intercept of a locked app
   */
  static async checkForInterceptedLaunch(): Promise<string | null> {
    if (Platform.OS !== 'android' || !UsageStatsModule) return null;
    try {
      return await UsageStatsModule.getLaunchInterceptPackage();
    } catch {
      return null;
    }
  }

  /**
   * Load stored apps or initialize with defaults
   */
  static async loadBlockedApps(): Promise<BlockedApp[]> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (err) {
      console.warn('Failed to load blocked apps:', err);
    }
    return DEFAULT_BLOCKED_APPS;
  }

  /**
   * Save apps to storage and sync with native real-time blocker
   */
  static async saveBlockedApps(apps: BlockedApp[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
      await this.syncLockedPackages(apps);
    } catch (err) {
      console.warn('Failed to save blocked apps:', err);
    }
  }

  /**
   * Check if date changed (midnight passed) and reset daily usage and cooldowns
   */
  static async checkDailyReset(apps: BlockedApp[]): Promise<BlockedApp[]> {
    const today = new Date().toISOString().split('T')[0];
    const lastDate = await AsyncStorage.getItem('@code_to_wake_last_reset_date');

    if (lastDate !== today) {
      // Midnight has passed! It is a brand new day.
      const resetApps = apps.map((app) => ({
        ...app,
        currentUsageMinutes: 0,
        lockUntil: undefined,
        tempUnlockUntil: undefined,
      }));

      await AsyncStorage.setItem('@code_to_wake_last_reset_date', today);
      await this.saveBlockedApps(resetApps);
      await this.syncLockedPackages(resetApps);
      return resetApps;
    }

    return apps;
  }

  /**
   * Sync today's foreground minutes from Android UsageStatsManager
   */
  static async syncUsageStats(rawApps: BlockedApp[]): Promise<BlockedApp[]> {
    // 1. First ensure daily midnight reset is applied if a new day started
    const apps = await this.checkDailyReset(rawApps);

    if (Platform.OS !== 'android' || !UsageStatsModule) {
      return apps;
    }

    try {
      const hasPerm = await UsageStatsModule.hasUsageStatsPermission();
      if (!hasPerm) return apps;

      const packages = apps.map((a) => a.packageName);
      const usageMap: Record<string, number> = await UsageStatsModule.getMultipleDailyUsage(packages);

      const now = Date.now();
      const updated = apps.map((app) => {
        const trackedMinutes = Math.round(usageMap[app.packageName] || 0);

        // Check if temporary unlock pass is active
        const passActive = app.tempUnlockUntil && new Date(app.tempUnlockUntil).getTime() > now;

        // Check if cooldown was active and has now completed
        let lockUntil = app.lockUntil;
        let tempUnlockUntil = app.tempUnlockUntil;

        if (lockUntil && new Date(lockUntil).getTime() <= now) {
          // The user waited through the entire cooldown! Reward with an unblocked session
          const sessionMinutes = app.earnedTimeMinutes || 20;
          tempUnlockUntil = new Date(now + sessionMinutes * 60 * 1000).toISOString();
          lockUntil = undefined;
        } else if (!passActive && trackedMinutes >= app.dailyLimitMinutes) {
          // Daily limit reached: if not already in cooldown, start one
          if (!lockUntil) {
            lockUntil = new Date(now + app.cooldownHours * 60 * 60 * 1000).toISOString();
          }
        }

        return {
          ...app,
          currentUsageMinutes: trackedMinutes,
          lockUntil,
          tempUnlockUntil,
        };
      });

      await this.saveBlockedApps(updated);
      await this.syncLockedPackages(updated);
      return updated;
    } catch (err) {
      console.warn('Error syncing usage stats:', err);
      return apps;
    }
  }

  /**
   * Sync app configurations, limits, and lock states to native AccessibilityService SharedPreferences
   */
  static async syncLockedPackages(apps: BlockedApp[]): Promise<void> {
    if (Platform.OS !== 'android' || !UsageStatsModule) return;

    try {
      const now = Date.now();
      const payload = apps.map((app) => ({
        packageName: app.packageName,
        isEnabled: app.isEnabled,
        dailyLimitMinutes: app.dailyLimitMinutes,
        cooldownHours: app.cooldownHours,
        earnedTimeMinutes: app.earnedTimeMinutes,
        currentUsageMinutes: app.currentUsageMinutes || 0,
        lockUntil: app.lockUntil ? new Date(app.lockUntil).getTime() : 0,
        tempUnlockUntil: app.tempUnlockUntil ? new Date(app.tempUnlockUntil).getTime() : 0,
      }));

      if (UsageStatsModule.syncAppLimits) {
        await UsageStatsModule.syncAppLimits(payload);
      } else {
        const lockedList: string[] = [];
        for (const app of apps) {
          if (!app.isEnabled) continue;

          const status = this.getLockStatus(app);
          if (status.isLocked) {
            lockedList.push(app.packageName);
          }

          // Sync temporary pass if active
          if (app.tempUnlockUntil) {
            const passTime = new Date(app.tempUnlockUntil).getTime();
            if (passTime > now) {
              await UsageStatsModule.setPassForPackage(app.packageName, passTime);
            }
          }
        }

        await UsageStatsModule.setLockedPackages(lockedList);
      }
    } catch (err) {
      console.warn('Failed to sync app limits to AccessibilityService:', err);
    }
  }

  /**
   * Grant a temporary pass (e.g. +20 mins) after solving a LeetCode problem
   */
  static async grantTemporaryPass(
    apps: BlockedApp[],
    appId: string,
    passMinutes: number
  ): Promise<BlockedApp[]> {
    try {
      const now = Date.now();
      const unlockUntil = new Date(now + passMinutes * 60 * 1000).toISOString();

      const updated = apps.map((app) => {
        if (app.id === appId) {
          if (Platform.OS === 'android' && UsageStatsModule) {
            UsageStatsModule.setPassForPackage(app.packageName, new Date(unlockUntil).getTime());
          }
          return {
            ...app,
            tempUnlockUntil: unlockUntil,
            lockUntil: undefined, // Clears active cooldown
          };
        }
        return app;
      });

      await this.saveBlockedApps(updated);
      await this.syncLockedPackages(updated);
      return updated;
    } catch (err) {
      console.warn('Failed to grant temporary pass:', err);
      return apps;
    }
  }

  /**
   * Evaluate whether an app is currently locked
   */
  static getLockStatus(app: BlockedApp): {
    isLocked: boolean;
    passRemainingMinutes: number;
    cooldownRemainingMinutes: number;
  } {
    const now = Date.now();

    // 1. Check if temporary earned pass is active
    if (app.tempUnlockUntil) {
      const passTime = new Date(app.tempUnlockUntil).getTime();
      if (passTime > now) {
        const passRemaining = Math.max(1, Math.ceil((passTime - now) / (1000 * 60)));
        return {
          isLocked: false,
          passRemainingMinutes: passRemaining,
          cooldownRemainingMinutes: 0,
        };
      }
    }

    // 2. Check cooldown state
    if (app.lockUntil) {
      const lockTime = new Date(app.lockUntil).getTime();
      if (lockTime > now) {
        const cooldownRemaining = Math.max(1, Math.ceil((lockTime - now) / (1000 * 60)));
        return {
          isLocked: true,
          passRemainingMinutes: 0,
          cooldownRemainingMinutes: cooldownRemaining,
        };
      } else {
        // Cooldown has expired! The user waited through the required duration
        return {
          isLocked: false,
          passRemainingMinutes: 0,
          cooldownRemainingMinutes: 0,
        };
      }
    }

    // 3. Check if daily limit is reached
    if (app.currentUsageMinutes >= app.dailyLimitMinutes) {
      return {
        isLocked: true,
        passRemainingMinutes: 0,
        cooldownRemainingMinutes: 0,
      };
    }

    return {
      isLocked: false,
      passRemainingMinutes: 0,
      cooldownRemainingMinutes: 0,
    };
  }

  /**
   * Launch the target app package (e.g. Instagram) directly
   */
  static async launchApp(packageName: String): Promise<boolean> {
    if (Platform.OS !== 'android' || !UsageStatsModule) return false;
    try {
      return await UsageStatsModule.openApp(packageName);
    } catch {
      return false;
    }
  }
}
