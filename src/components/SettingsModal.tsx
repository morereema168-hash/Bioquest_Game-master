import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppState } from '../context/AppStateContext';
import { colors, fontFamilies, radii, shadows, spacing, typography } from '../theme/tokens';

export const SettingsModal: React.FC = () => {
  const {
    user,
    inventory,
    settingsModalVisible,
    closeSettingsModal,
    logoutUser,
  } = useAppState();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logoutUser();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <Modal
      visible={settingsModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={closeSettingsModal}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}>
          <View style={styles.titleRow}>
            <Ionicons name="settings-outline" size={22} color={colors.primary} />
            <Text style={typography.headlineMd}>Settings</Text>
          </View>
          <TouchableOpacity
            onPress={closeSettingsModal}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Close Settings"
          >
            <Ionicons name="close" size={20} color={colors.ink} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Account</Text>
            <View style={styles.infoRow}>
              <Text style={typography.bodyMd}>Explorer</Text>
              <Text style={styles.infoValue}>
                {user?.displayName ?? 'Wild Ranger'}
              </Text>
            </View>
            <View style={[styles.infoRow, styles.divider]}>
              <Text style={typography.bodyMd}>Email</Text>
              <Text style={styles.infoValue} numberOfLines={1}>
                {user?.email ?? '—'}
              </Text>
            </View>
            <View style={[styles.infoRow, styles.divider]}>
              <Text style={typography.bodyMd}>Level & XP</Text>
              <Text style={styles.infoValue}>
                LVL {user?.level ?? 1} • {user?.xp ?? 0} XP
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Cloud Sync</Text>
            <View style={styles.syncRow}>
              <Ionicons name="cloud-done-outline" size={20} color={colors.success} />
              <Text style={styles.syncText}>
                Connected to Supabase ({inventory.length}{' '}
                {inventory.length === 1 ? 'specimen' : 'specimens'} synced)
              </Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.86}
            style={[styles.signOutBtn, signingOut && styles.signOutBtnDisabled]}
            onPress={() => void handleSignOut()}
            disabled={signingOut}
          >
            {signingOut ? (
              <ActivityIndicator size="small" color={colors.error} />
            ) : (
              <>
                <Ionicons name="log-out-outline" size={19} color={colors.error} />
                <Text style={styles.signOutText}>Sign Out</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.page,
    paddingVertical: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: spacing.page,
    paddingTop: spacing.xs,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    gap: spacing.xs,
    ...shadows.card,
  },
  sectionLabel: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    gap: spacing.md,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.surfaceDim,
  },
  infoValue: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
    flexShrink: 1,
    textAlign: 'right',
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: 4,
  },
  syncText: {
    ...typography.bodyMd,
    color: colors.ink,
    flex: 1,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1.5,
    borderColor: colors.error,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  signOutBtnDisabled: {
    opacity: 0.7,
  },
  signOutText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.error,
  },
});
