import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OwlEmblem } from '../components/OwlEmblem';
import { colors, fontFamilies, radii, shadows, spacing, typography } from '../theme/tokens';

export const ArenaScreen: React.FC = () => {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={typography.headlineLg}>Arena</Text>
          <Text style={typography.bodyMd}>Friendly field battles & seasonal brackets</Text>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.badgePill}>
            <Ionicons name="trophy" size={14} color={colors.ink} />
            <Text style={styles.badgeText}>COMING SOON</Text>
          </View>

          <View style={styles.emblemWrap}>
            <OwlEmblem size={94} pulseScanner />
          </View>

          <Text style={styles.heroTitle}>
            3v3 Species Arena & Campus Tournaments — Coming Soon
          </Text>
          <Text style={styles.heroDesc}>
            Assemble a 3-species squad from your BioDex Inventory, challenge nearby explorers, and compete in campus ecology brackets.
          </Text>

          {/* 3v3 Squad Preview Slots */}
          <View style={styles.versusRow}>
            <View style={styles.squadSlots}>
              {[0, 1, 2].map((slot) => (
                <View key={`home-${slot}`} style={styles.slotCircle}>
                  <Ionicons name="leaf" size={16} color={colors.primary} />
                </View>
              ))}
            </View>

            <View style={styles.vsBadge}>
              <Text style={styles.vsText}>3v3</Text>
            </View>

            <View style={styles.squadSlots}>
              {[0, 1, 2].map((slot) => (
                <View key={`away-${slot}`} style={[styles.slotCircle, styles.slotCircleAway]}>
                  <Ionicons name="paw" size={16} color={colors.secondaryDeep} />
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.featureList}>
          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="flash-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.featureCopy}>
              <Text style={typography.titleMd}>Habitat Synergy</Text>
              <Text style={typography.bodyMd}>
                Combine Plant, Bird, Insect, and Animal discoveries for squad bonuses.
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="school-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.featureCopy}>
              <Text style={typography.titleMd}>Campus Leaderboards</Text>
              <Text style={typography.bodyMd}>
                Represent your park or university quad in weekly biodiversity sprints.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: spacing.page,
    paddingTop: spacing.md,
    paddingBottom: spacing.section,
    gap: spacing.lg,
  },
  header: {
    gap: 2,
  },
  heroCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    padding: spacing.page,
    borderWidth: 1.5,
    borderColor: colors.outline,
    alignItems: 'center',
    ...shadows.card,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.amber,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
    marginBottom: spacing.md,
  },
  badgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: 0.7,
  },
  emblemWrap: {
    marginBottom: spacing.md,
  },
  heroTitle: {
    ...typography.headlineMd,
    textAlign: 'center',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  heroDesc: {
    ...typography.bodyMd,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  versusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  squadSlots: {
    flexDirection: 'row',
    gap: 6,
  },
  slotCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotCircleAway: {
    borderColor: colors.secondary,
  },
  vsBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  vsText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    fontWeight: '700',
    color: colors.amber,
  },
  featureList: {
    gap: spacing.sm,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceCard,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  featureIcon: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.outline,
  },
  featureCopy: {
    flex: 1,
    gap: 2,
  },
});
