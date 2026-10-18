/**
 * @format
 */
import { AppRegistry } from 'react-native';
import notifee, { EventType } from '@notifee/react-native';
import App from './App';
import { name as appName } from './app.json';

// Register background notification handler for Android alarms
notifee.onBackgroundEvent(async ({ type, detail }) => {
  const { notification, pressAction } = detail;
  console.log('[notifee] Background event received:', type, notification?.id);

  if (type === EventType.DELIVERED || type === EventType.PRESS || type === EventType.ACTION_PRESS) {
    // Android Full-screen intent automatically brings MainActivity to the foreground
  }
});

AppRegistry.registerComponent(appName, () => App);
