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
import { RootStackParamList } from '../types';
import { Colors } from '../theme';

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

  return (
    <NavigationContainer ref={navigationRef}>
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
      </Stack.Navigator>
    </NavigationContainer>
  );
}
