// MoleCheck AI - Mobile App
// Main entry point

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation';
import { useStore } from './src/store';

export default function App() {
  const loadUser = useStore((state) => state.loadUser);

  useEffect(() => {
    // Load user on app start (check for saved token)
    loadUser();
  }, []);

  return (
    <SafeAreaProvider>
      <RootNavigator />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
