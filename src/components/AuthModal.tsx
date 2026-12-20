import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppState } from '../context/AppStateContext';
import { colors, fontFamilies, radii, shadows, spacing, typography } from '../theme/tokens';
import { OwlEmblem } from './OwlEmblem';

type AuthStep =
  | 'choice'
  | 'email_login'
  | 'email_signup'
  | 'verify_code'
  | 'forgot_password';

export const AuthModal: React.FC = () => {
  const { authModalVisible, closeAuthModal, loginDemoUser } = useAppState();
  const [step, setStep] = useState<AuthStep>('choice');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const resetAndClose = () => {
    setStep('choice');
    setErrorMsg(null);
    setInfoMsg(null);
    setCode('');
    closeAuthModal();
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    await loginDemoUser({
      email: 'wild.ranger@gmail.com',
      displayName: 'Wild Ranger',
      provider: 'google',
    });
    setStep('choice');
  };

  const handleEmailLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter your email and password.');
      return;
    }
    setErrorMsg(null);
    await loginDemoUser({
      email: email.trim(),
      provider: 'email',
    });
    setStep('choice');
  };

  const handleStartSignUp = () => {
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter an email and password to continue.');
      return;
    }
    setErrorMsg(null);
    setInfoMsg(`We sent a 6-digit verification code to ${email.trim()}.`);
    setStep('verify_code');
  };

  const handleVerifyCode = async () => {
    const cleanCode = code.trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      setErrorMsg('Enter a valid 6-digit numeric code.');
      return;
    }
    setErrorMsg(null);
    await loginDemoUser({
      email: email.trim() || 'explorer@bioquest.app',
      displayName: displayName.trim() || undefined,
      provider: 'email',
    });
    setStep('choice');
    setCode('');
    setInfoMsg(null);
  };

  const handleForgotPassword = () => {
    if (!email.trim()) {
      setErrorMsg('Enter your email address to receive a reset code.');
      return;
    }
    setErrorMsg(null);
    setInfoMsg(`Reset code sent to ${email.trim()}. Enter any 6 digits.`);
    setStep('verify_code');
  };

  const goBack = () => {
    setErrorMsg(null);
    setInfoMsg(null);
    if (step === 'verify_code' || step === 'forgot_password') {
      setStep('email_login');
      return;
    }
    setStep('choice');
  };

  return (
    <Modal
      visible={authModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={resetAndClose}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.topBar}>
            {step !== 'choice' ? (
              <TouchableOpacity onPress={goBack} style={styles.navIconBtn}>
                <Ionicons name="arrow-back" size={20} color={colors.ink} />
              </TouchableOpacity>
            ) : (
              <View style={styles.navPlaceholder} />
            )}

            <Text style={styles.topBarTitle}>Account</Text>

            <TouchableOpacity onPress={resetAndClose} style={styles.navIconBtn}>
              <Ionicons name="close" size={20} color={colors.ink} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.brandHeader}>
              <OwlEmblem size={88} pulseScanner={step === 'choice'} />
              <Text style={styles.brandTitle}>BioQuest</Text>
              <Text style={styles.brandTagline}>Quest into the Wild</Text>
            </View>

            {errorMsg ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={colors.error} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            {infoMsg ? (
              <View style={styles.infoBanner}>
                <Ionicons name="mail-open-outline" size={18} color={colors.primary} />
                <Text style={styles.infoText}>{infoMsg}</Text>
              </View>
            ) : null}

            {step === 'choice' && (
              <View style={styles.card}>
                <Text style={styles.cardHeading}>Sign in to track your BioDex</Text>
                <Text style={styles.cardSub}>
                  Save your discoveries and track your exploration progress.
                </Text>

                <TouchableOpacity
                  activeOpacity={0.88}
                  style={styles.primaryBtn}
                  onPress={handleGoogleLogin}
                >
                  <Ionicons name="logo-google" size={18} color={colors.surfaceCard} />
                  <Text style={styles.primaryBtnText}>Continue with Google</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  style={styles.secondaryBtn}
                  onPress={() => {
                    setErrorMsg(null);
                    setInfoMsg(null);
                    setStep('email_login');
                  }}
                >
                  <Ionicons name="mail-outline" size={18} color={colors.primary} />
                  <Text style={styles.secondaryBtnText}>Continue with Email</Text>
                </TouchableOpacity>
              </View>
            )}

            {step === 'email_login' && (
              <View style={styles.card}>
                <Text style={styles.cardHeading}>Welcome back, Explorer</Text>
                <Text style={styles.cardSub}>
                  Enter your credentials to continue.
                </Text>

                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="ranger@bioquest.app"
                  placeholderTextColor={colors.secondary}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                />

                <Text style={styles.inputLabel}>Password</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.secondary}
                  secureTextEntry
                  style={styles.input}
                />

                <TouchableOpacity
                  style={styles.linkRight}
                  onPress={() => {
                    setErrorMsg(null);
                    setInfoMsg(null);
                    setStep('forgot_password');
                  }}
                >
                  <Text style={styles.linkText}>Forgot password?</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.88}
                  style={styles.primaryBtn}
                  onPress={handleEmailLogin}
                >
                  <Text style={styles.primaryBtnText}>Log In</Text>
                </TouchableOpacity>

                <View style={styles.switchRow}>
                  <Text style={typography.bodyMd}>New to BioQuest?</Text>
                  <Pressable
                    onPress={() => {
                      setErrorMsg(null);
                      setInfoMsg(null);
                      setStep('email_signup');
                    }}
                  >
                    <Text style={styles.linkTextBold}>Sign Up</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {step === 'email_signup' && (
              <View style={styles.card}>
                <Text style={styles.cardHeading}>Create Explorer Account</Text>
                <Text style={styles.cardSub}>
                  Join BioQuest and start mapping urban biodiversity.
                </Text>

                <Text style={styles.inputLabel}>Explorer Name (optional)</Text>
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="e.g. Maya Lin"
                  placeholderTextColor={colors.secondary}
                  style={styles.input}
                />

                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="maya@bioquest.app"
                  placeholderTextColor={colors.secondary}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                />

                <Text style={styles.inputLabel}>Password</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Create a password"
                  placeholderTextColor={colors.secondary}
                  secureTextEntry
                  style={styles.input}
                />

                <TouchableOpacity
                  activeOpacity={0.88}
                  style={styles.primaryBtn}
                  onPress={handleStartSignUp}
                >
                  <Text style={styles.primaryBtnText}>Send Verification Code</Text>
                </TouchableOpacity>

                <View style={styles.switchRow}>
                  <Text style={typography.bodyMd}>Already registered?</Text>
                  <Pressable
                    onPress={() => {
                      setErrorMsg(null);
                      setInfoMsg(null);
                      setStep('email_login');
                    }}
                  >
                    <Text style={styles.linkTextBold}>Log In</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {step === 'verify_code' && (
              <View style={styles.card}>
                <Text style={styles.cardHeading}>Verify Email Code</Text>
                <Text style={styles.cardSub}>
                  Enter the 6-digit code sent to your email to activate your profile.
                </Text>

                <Text style={styles.inputLabel}>6-Digit Code</Text>
                <TextInput
                  value={code}
                  onChangeText={(val) => setCode(val.replace(/[^0-9]/g, '').slice(0, 6))}
                  placeholder="123456"
                  placeholderTextColor={colors.secondary}
                  keyboardType="number-pad"
                  maxLength={6}
                  style={[styles.input, styles.codeInput]}
                />

                <TouchableOpacity
                  activeOpacity={0.88}
                  style={styles.primaryBtn}
                  onPress={handleVerifyCode}
                >
                  <Text style={styles.primaryBtnText}>Verify & Enter</Text>
                </TouchableOpacity>
              </View>
            )}

            {step === 'forgot_password' && (
              <View style={styles.card}>
                <Text style={styles.cardHeading}>Reset Password</Text>
                <Text style={styles.cardSub}>
                  Enter your email to receive a 6-digit reset code.
                </Text>

                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="ranger@bioquest.app"
                  placeholderTextColor={colors.secondary}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                />

                <TouchableOpacity
                  activeOpacity={0.88}
                  style={styles.primaryBtn}
                  onPress={handleForgotPassword}
                >
                  <Text style={styles.primaryBtnText}>Send Reset Code</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.page,
    paddingVertical: spacing.sm,
  },
  navIconBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navPlaceholder: {
    width: 38,
    height: 38,
  },
  topBarTitle: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  scrollContent: {
    paddingHorizontal: spacing.page,
    paddingBottom: spacing.section,
  },
  brandHeader: {
    alignItems: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  brandTitle: {
    ...typography.headlineLg,
    color: colors.primary,
    marginTop: spacing.sm,
  },
  brandTagline: {
    ...typography.labelLg,
    color: colors.secondaryDeep,
    marginTop: 2,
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
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.scannerBlue,
    borderRadius: radii.md,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  infoText: {
    ...typography.bodyMd,
    color: colors.primary,
    flex: 1,
  },
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    padding: spacing.page,
    borderWidth: 1,
    borderColor: colors.outline,
    ...shadows.card,
  },
  cardHeading: {
    ...typography.headlineMd,
    color: colors.ink,
    marginBottom: spacing.xxs,
  },
  cardSub: {
    ...typography.bodyMd,
    marginBottom: spacing.lg,
  },
  inputLabel: {
    ...typography.labelSm,
    color: colors.ink,
    marginBottom: spacing.xxs + 2,
    marginTop: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  codeInput: {
    textAlign: 'center',
    letterSpacing: 10,
    fontFamily: fontFamilies.bold,
    fontSize: 22,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: spacing.md - 2,
    marginTop: spacing.sm,
  },
  primaryBtnText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.surfaceCard,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: spacing.md - 2,
    marginTop: spacing.sm,
  },
  secondaryBtnText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
  },
  linkRight: {
    alignSelf: 'flex-end',
    marginBottom: spacing.xs,
  },
  linkText: {
    ...typography.labelSm,
    color: colors.primary,
  },
  linkTextBold: {
    ...typography.labelSm,
    fontFamily: fontFamilies.semiBold,
    fontWeight: '600',
    color: colors.primary,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xxs + 2,
    marginTop: spacing.lg,
  },
});