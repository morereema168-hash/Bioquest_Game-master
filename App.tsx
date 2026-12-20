import 'react-native-reanimated';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { Session } from '@supabase/supabase-js';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SettingsModal } from './src/components/SettingsModal';
import { SplashOverlay } from './src/components/SplashOverlay';
import { AppStateProvider } from './src/context/AppStateContext';
import { supabase } from './src/lib/supabase';
import { AppNavigator } from './src/navigation/AppNavigator';
import { AuthScreen } from './src/screens/AuthScreen';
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

  const [session, setSession] = useState<Session | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [splashVisible, setSplashVisible] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data.session ?? null);
        setSessionChecked(true);
      })
      .catch(() => {
        if (!mounted) return;
        setSession(null);
        setSessionChecked(true);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setSessionChecked(true);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!fontsLoaded || !sessionChecked) {
    return (
      <View style={styles.bootContainer}>
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <StatusBar style="dark" />
        {!session ? (
          <AuthScreen />
        ) : (
          <AppStateProvider session={session}>
            <NavigationContainer theme={BioQuestTheme}>
              <AppNavigator />
            </NavigationContainer>
            <ProfileScreen />
            <SettingsModal />
          </AppStateProvider>
        )}
        {splashVisible ? (
          <SplashOverlay onFinish={() => setSplashVisible(false)} />
        ) : null}
      </View>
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
