// ============================================================
// CODE TO WAKE — Root App Component (React Native CLI)
// ============================================================
import React from 'react';
import { View, StyleSheet, Text, StatusBar, SafeAreaView } from 'react-native';
import { AppProvider } from './src/store/AppContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { Colors } from './src/theme';

export default function App() {
  return (
    <AppProvider>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />
      <SafeAreaView style={styles.container}>
        <AppNavigator />
      </SafeAreaView>
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
});

