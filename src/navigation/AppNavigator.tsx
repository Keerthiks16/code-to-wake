// ============================================================
// CODE TO WAKE — Navigation Setup
// ============================================================
import React, { useEffect } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppStore } from '../store/AppContext';
import { HomeScreen } from '../screens/HomeScreen';
import { AddAlarmScreen } from '../screens/AddAlarmScreen';
import { AlarmRingingScreen } from '../screens/AlarmRingingScreen';
import { ChallengeScreen } from '../screens/ChallengeScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { FocusShieldScreen } from '../screens/FocusShieldScreen';
import { AppLockChallengeScreen } from '../screens/AppLockChallengeScreen';
import { AppBlockerService } from '../services/appBlockerService';
import { RootStackParamList } from '../types';
import { Colors } from '../theme';
import { AppState } from 'react-native';

import notifee, { EventType } from '@notifee/react-native';

const Stack = createNativeStackNavigator<RootStackParamList>();
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function AppNavigator() {
  const { state, setActiveAlarm } = useAppStore();

  useEffect(() => {
    if (state.activeAlarmId && navigationRef.isReady()) {
      navigationRef.navigate('AlarmRinging', { alarmId: state.activeAlarmId });
    }
  }, [state.activeAlarmId]);

  // Check for alarm notifications opening the app or delivering while open
  useEffect(() => {
    async function checkInitialNotification() {
      try {
        const initial = await notifee.getInitialNotification();
        if (initial?.notification?.data?.alarmId) {
          setActiveAlarm(String(initial.notification.data.alarmId));
        }
      } catch (err) {
        console.warn('Failed to check initial notification:', err);
      }
    }
    checkInitialNotification();

    const unsubscribe = notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.DELIVERED || type === EventType.PRESS || type === EventType.ACTION_PRESS) {
        const alarmId = detail.notification?.data?.alarmId;
        if (alarmId) {
          setActiveAlarm(String(alarmId));
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Check if app was opened because AccessibilityService intercepted a locked app
  const checkInterceptedApp = async () => {
    try {
      const lockedPackage = await AppBlockerService.checkForInterceptedLaunch();
      if (lockedPackage) {
        const doNavigate = async (retries = 10) => {
          if (navigationRef.isReady()) {
            const apps = await AppBlockerService.loadBlockedApps();
            const target = apps.find((a) => a.packageName === lockedPackage);
            if (target) {
              const currentRoute = navigationRef.getCurrentRoute()?.name;
              const currentParams = navigationRef.getCurrentRoute()?.params as any;
              if (currentRoute !== 'AppLockChallenge' || currentParams?.appId !== target.id) {
                navigationRef.navigate('AppLockChallenge', { appId: target.id });
              }
            }
          } else if (retries > 0) {
            setTimeout(() => doNavigate(retries - 1), 100);
          }
        };
        doNavigate();
      }
    } catch (err) {
      console.warn('Error checking intercepted launch:', err);
    }
  };

  // Ensure blocked apps limits and lock states are synchronized with native accessibility service
  useEffect(() => {
    async function syncApps() {
      try {
        const apps = await AppBlockerService.loadBlockedApps();
        await AppBlockerService.syncUsageStats(apps);
      } catch (err) {
        console.warn('Failed to sync blocked apps on launch:', err);
      }
    }
    syncApps();
  }, []);

  useEffect(() => {
    checkInterceptedApp();

    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        checkInterceptedApp();
      }
    });

    return () => sub.remove();
  }, []);

  return (
    <NavigationContainer ref={navigationRef} onReady={checkInterceptedApp}>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.bg },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="AddAlarm"
          component={AddAlarmScreen}
          options={{
            animation: 'slide_from_bottom',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="AlarmRinging"
          component={AlarmRingingScreen}
          options={{
            gestureEnabled: false, // Can't swipe to dismiss
            animation: 'fade',
          }}
        />
        <Stack.Screen
          name="Challenge"
          component={ChallengeScreen}
          options={{
            gestureEnabled: false, // Can't swipe to dismiss
            animation: 'fade',
          }}
        />
        <Stack.Screen
          name="Stats"
          component={StatsScreen}
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="FocusShield"
          component={FocusShieldScreen}
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="AppLockChallenge"
          component={AppLockChallengeScreen}
          options={{
            gestureEnabled: false,
            animation: 'slide_from_bottom',
            presentation: 'modal',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
