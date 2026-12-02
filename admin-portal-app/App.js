import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import AppPreloader from './src/components/common/AppPreloader';

export default function App() {
  const [showPreloader, setShowPreloader] = useState(true);

  return (
    <GestureHandlerRootView style={{ flex: 1, minHeight: 0 }}>
      <SafeAreaProvider style={{ flex: 1, minHeight: 0 }}>
        <AuthProvider>
          <StatusBar style="dark" />
          <AppNavigator />
          {showPreloader ? (
            <AppPreloader onComplete={() => setShowPreloader(false)} />
          ) : null}
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
