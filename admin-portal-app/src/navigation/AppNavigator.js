import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AuthNavigator from './AuthNavigator';
import RoleNavigator from './RoleNavigator';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme/colors';

export default function AppNavigator() {
  const { currentUser, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={COLORS.saffron600} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {currentUser ? <RoleNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
});
