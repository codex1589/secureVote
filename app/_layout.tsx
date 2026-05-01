import { StatusBar } from 'expo-status-bar';
import React from 'react';
import 'react-native-reanimated';
import { AppNavigator } from '../src/navigation/AppNavigator';

export default function RootLayout() {
  return (
    <>
      <AppNavigator />
      <StatusBar style="auto" />
    </>
  );
}
