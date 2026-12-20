import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OwlEmblem } from '../components/OwlEmblem';
import { supabase } from '../lib/supabase';
import { colors, fontFamilies, radii, shadows, spacing, typography } from '../theme/tokens';

type AuthMode = 'login' | 'signup';

export const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const toggleMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleSubmit = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password;

    if (!cleanEmail || !cleanPassword) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    if (mode === 'signup' && cleanPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        });
        if (error) {
          setErrorMsg(error.message);
        }
      } else {
        const cleanUsername = username.trim();
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: cleanPassword,
          options: cleanUsername
            ? { data: { full_name: cleanUsername } }
            : undefined,
        });

        if (error) {
          setErrorMsg(error.message);
          return;
        }

        if (!data.session) {
          setInfoMsg(
            'Account created! Check your email to confirm your address, then sign in.'
          );
          setMode('login');
          setPassword('');
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Authentication failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View style={styles.brandHeader}>
            <OwlEmblem size={96} pulseScanner />
            <Text style={styles.brandTitle}>BioQuest</Text>
            <Text style={styles.brandTagline}>Quest into the Wild</Text>
          </View>

          {/* Segmented Mode Switcher */}
          <View style={styles.modeToggle}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.modeBtn, mode === 'login' && styles.modeBtnActive]}
              onPress={() => toggleMode('login')}
              disabled={loading}
            >
              <Text
                style={[
                  styles.modeBtnText,
                  mode === 'login' && styles.modeBtnTextActive,
                ]}
              >
                Log In
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.modeBtn, mode === 'signup' && styles.modeBtnActive]}
              onPress={() => toggleMode('signup')}
              disabled={loading}
            >
              <Text
                style={[
                  styles.modeBtnText,
                  mode === 'signup' && styles.modeBtnTextActive,
                ]}
              >
                Create Account
              </Text>
            </TouchableOpacity>
          </View>

          {/* Feedback Banners */}
          {errorMsg ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={colors.error} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          {infoMsg ? (
            <View style={styles.infoBanner}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={styles.infoText}>{infoMsg}</Text>
            </View>
          ) : null}

          {/* Form Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {mode === 'login' ? 'Welcome back, Explorer' : 'Join the Expedition'}
            </Text>
            <Text style={styles.cardSubtitle}>
              {mode === 'login'
                ? 'Sign in to sync your BioDex sightings and field map.'
                : 'Create your explorer profile to log species in the cloud.'}
            </Text>

            {mode === 'signup' ? (
              <>
                <Text style={styles.inputLabel}>Explorer Username (optional)</Text>
                <TextInput
                  value={username}
                  onChangeText={setUsername}
                  placeholder="e.g. Wild Ranger"
                  placeholderTextColor={colors.secondary}
                  autoCapitalize="words"
                  editable={!loading}
                  style={styles.input}
                />
              </>
            ) : null}

            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="explorer@bioquest.app"
              placeholderTextColor={colors.secondary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              editable={!loading}
              style={styles.input}
            />

            <Text style={styles.inputLabel}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
              placeholderTextColor={colors.secondary}
              secureTextEntry
              editable={!loading}
              style={styles.input}
            />

            <TouchableOpacity
              activeOpacity={0.88}
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color={colors.surfaceCard} />
              ) : (
                <>
                  <Ionicons
                    name={mode === 'login' ? 'log-in-outline' : 'person-add-outline'}
                    size={19}
                    color={colors.surfaceCard}
                  />
                  <Text style={styles.submitBtnText}>
                    {mode === 'login' ? 'Log In' : 'Create Account'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.page,
    paddingVertical: spacing.section,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  brandTitle: {
    ...typography.displayLg,
    color: colors.primary,
    marginTop: spacing.sm,
  },
  brandTagline: {
    ...typography.labelLg,
    color: colors.secondaryDeep,
    marginTop: 2,
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceDim,
    borderRadius: radii.lg,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.secondary,
    marginBottom: spacing.md,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: colors.primary,
  },
  modeBtnText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  modeBtnTextActive: {
    color: colors.surfaceCard,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: '#FDECEC',
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radii.md,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    ...typography.bodyMd,
    color: colors.error,
    flex: 1,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: '#E5F4E8',
    borderWidth: 1,
    borderColor: '#A7D3B3',
    borderRadius: radii.md,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  infoText: {
    ...typography.bodyMd,
    color: colors.success,
    flex: 1,
  },
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    padding: spacing.page,
    borderWidth: 1.5,
    borderColor: colors.outline,
    ...shadows.card,
  },
  cardTitle: {
    ...typography.headlineMd,
    color: colors.ink,
    marginBottom: 4,
  },
  cardSubtitle: {
    ...typography.bodyMd,
    marginBottom: spacing.md,
  },
  inputLabel: {
    ...typography.labelSm,
    color: colors.ink,
    marginBottom: 6,
    marginTop: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    color: colors.ink,
    marginBottom: spacing.xs,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    marginTop: spacing.md,
  },
  submitBtnDisabled: {
    opacity: 0.75,
  },
  submitBtnText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.surfaceCard,
  },
});
