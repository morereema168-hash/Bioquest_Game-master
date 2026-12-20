import 'react-native-reanimated';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthModal } from './src/components/AuthModal';
import { SplashOverlay } from './src/components/SplashOverlay';
import { AppStateProvider } from './src/context/AppStateContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { colors } from './src/theme/tokens';

const BioQuestTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.surface,
    card: colors.surfaceCard,
    text: colors.ink,
    border: colors.outline,
    notification: colors.amber,
  },
};

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const [splashVisible, setSplashVisible] = useState(true);

  if (!fontsLoaded) {
    return (
      <View style={styles.bootContainer}>
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <View style={styles.root}>
          <StatusBar style="dark" />
          <NavigationContainer theme={BioQuestTheme}>
            <AppNavigator />
          </NavigationContainer>
          <AuthModal />
          <ProfileScreen />
          {splashVisible ? (
            <SplashOverlay onFinish={() => setSplashVisible(false)} />
          ) : null}
        </View>
      </AppStateProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  bootContainer: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
});

