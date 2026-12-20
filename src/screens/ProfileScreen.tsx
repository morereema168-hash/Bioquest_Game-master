import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OwlEmblem } from '../components/OwlEmblem';
import { useAppState } from '../context/AppStateContext';
import { colors, fontFamilies, radii, shadows, spacing, typography } from '../theme/tokens';

export const ProfileScreen: React.FC = () => {
  const {
    user,
    inventory,
    profileModalVisible,
    closeProfileModal,
    openSettingsModal,
    logoutUser,
  } = useAppState();

  if (!user) return null;

  const xpPercent = Math.min(100, Math.round((user.xp / user.xpToNextLevel) * 100));
  const initials = user.displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <Modal
      visible={profileModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={closeProfileModal}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}>
          <Text style={typography.headlineMd}>Explorer Profile</Text>
          <View style={styles.topBarActions}>
            <TouchableOpacity
              onPress={openSettingsModal}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Open Settings"
            >
              <Ionicons name="settings-outline" size={20} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={closeProfileModal}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close Profile"
            >
              <Ionicons name="close" size={20} color={colors.ink} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {/* Identity Card */}
          <View style={styles.profileCard}>
            <View style={styles.avatarRow}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitials}>{initials || 'BQ'}</Text>
              </View>
              <View style={styles.identityMeta}>
                <Text style={typography.headlineMd}>{user.displayName}</Text>
                <Text style={typography.bodyMd}>{user.email}</Text>
                <View style={styles.providerChip}>
                  <Ionicons
                    name="cloud-done-outline"
                    size={12}
                    color={colors.primary}
                  />
                  <Text style={styles.providerText}>Supabase Account</Text>
                </View>
              </View>
            </View>

            {/* Level & XP Bar */}
            <View style={styles.xpSection}>
              <View style={styles.xpHeader}>
                <View style={styles.levelBadge}>
                  <Text style={styles.levelBadgeText}>LVL {user.level}</Text>
                </View>
                <Text style={styles.xpNumbers}>
                  {user.xp} / {user.xpToNextLevel} XP
                </Text>
              </View>
              <View style={styles.xpTrack}>
                <View style={[styles.xpFill, { width: `${xpPercent}%` }]} />
              </View>
            </View>
          </View>

          {/* Stats Card */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Ionicons name="leaf-outline" size={22} color={colors.primary} />
              <Text style={styles.statNumber}>{inventory.length}</Text>
              <Text style={typography.labelSm}>Species Captured</Text>
            </View>

            <View style={styles.statBox}>
              <Ionicons name="compass-outline" size={22} color={colors.amber} />
              <Text style={styles.statNumber}>LVL {user.level}</Text>
              <Text style={typography.labelSm}>Field Rank</Text>
            </View>
          </View>

          {/* Badges & Ranks Coming Soon */}
          <View style={styles.comingSoonCard}>
            <View style={styles.comingSoonHeader}>
              <OwlEmblem size={56} />
              <View style={styles.comingSoonCopy}>
                <Text style={typography.titleMd}>Badges & Ranks — Coming Soon</Text>
                <Text style={typography.bodyMd}>
                  Earn seasonal habitat badges, campus explorer titles, and field mastery ribbons.
                </Text>
              </View>
            </View>
          </View>

          {/* Sign Out */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.logoutBtn}
            onPress={() => void logoutUser()}
          >
            <Ionicons name="log-out-outline" size={18} color={colors.error} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </ScrollView>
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
  topBarActions: {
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
    paddingBottom: spacing.section,
    gap: spacing.md,
  },
  profileCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    ...shadows.card,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: colors.amber,
  },
  avatarInitials: {
    fontFamily: fontFamilies.bold,
    fontSize: 22,
    fontWeight: '700',
    color: colors.surface,
  },
  identityMeta: {
    flex: 1,
    gap: 3,
  },
  providerChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 3,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.outline,
    marginTop: 4,
  },
  providerText: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    fontWeight: '500',
    color: colors.primary,
  },
  xpSection: {
    marginTop: spacing.lg,
  },
  xpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  levelBadge: {
    backgroundColor: colors.amber,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.full,
  },
  levelBadgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
  },
  xpNumbers: {
    ...typography.labelSm,
    color: colors.primary,
  },
  xpTrack: {
    height: 10,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceDim,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: radii.full,
    backgroundColor: colors.primary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    gap: 4,
    ...shadows.card,
  },
  statNumber: {
    fontFamily: fontFamilies.bold,
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
  },
  comingSoonCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.outline,
  },
  comingSoonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  comingSoonCopy: {
    flex: 1,
    gap: 4,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1.5,
    borderColor: colors.error,
    borderRadius: radii.md,
    paddingVertical: spacing.md - 2,
    marginTop: spacing.sm,
  },
  logoutText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.error,
  },
});
