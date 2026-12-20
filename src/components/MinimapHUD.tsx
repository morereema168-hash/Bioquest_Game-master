import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeIn,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import { colors, fontFamilies, radii, shadows, spacing, typography } from '../theme/tokens';

export const MinimapHUD: React.FC = () => {
  const [expanded, setExpanded] = useState(false);
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.75);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.9, { duration: 1100, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 150 })
      ),
      -1,
      false
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 1100, easing: Easing.out(Easing.quad) }),
        withTiming(0.75, { duration: 150 })
      ),
      -1,
      false
    );
  }, []);

  const radarPingStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => setExpanded(true)}
        style={styles.miniCard}
        accessibilityRole="button"
        accessibilityLabel="Expand minimap radar"
      >
        <Svg width="100%" height="100%" viewBox="0 0 80 80">
          {/* Dark Radar Ground */}
          <Rect x="0" y="0" width="80" height="80" fill="#17382E" />
          {/* Park Sector Blocks */}
          <Rect x="8" y="8" width="26" height="22" rx="3" fill="#235141" />
          <Rect x="44" y="10" width="28" height="24" rx="3" fill="#235141" />
          <Rect x="10" y="42" width="24" height="28" rx="3" fill="#2A634D" />
          <Rect x="46" y="46" width="24" height="24" rx="3" fill="#235141" />

          {/* Grid / Streets */}
          <G stroke="#84B596" strokeWidth="2.4" opacity={0.8}>
            <Line x1="0" y1="38" x2="80" y2="38" />
            <Line x1="39" y1="0" x2="39" y2="80" />
            <Path d="M0 16 Q22 22 39 14 T80 20" fill="none" strokeWidth="1.4" opacity={0.55} />
            <Path d="M18 0 L18 80" strokeWidth="1.2" opacity={0.4} />
            <Path d="M62 0 L62 80" strokeWidth="1.2" opacity={0.4} />
          </G>
        </Svg>

        {/* Pulsing Explorer Location Dot */}
        <View style={styles.miniCenterDotWrap} pointerEvents="none">
          <Animated.View style={[styles.miniPingRing, radarPingStyle]} />
          <View style={styles.miniDotCore} />
        </View>

        {/* GTA-style North & Expand Badge */}
        <View style={styles.northBadge}>
          <Text style={styles.northText}>N</Text>
        </View>
      </TouchableOpacity>

      <Modal
        visible={expanded}
        animationType="fade"
        transparent
        onRequestClose={() => setExpanded(false)}
      >
        <View style={styles.modalBackdrop}>
          <SafeAreaView style={styles.modalSafeArea}>
            <Animated.View
              entering={ZoomIn.duration(260)}
              style={styles.expandedCard}
            >
              <View style={styles.expandedHeader}>
                <View style={styles.headerTitleRow}>
                  <Ionicons name="compass" size={20} color={colors.primary} />
                  <Text style={typography.titleMd}>Field Radar</Text>
                </View>
                <Pressable
                  onPress={() => setExpanded(false)}
                  style={styles.closeBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Close map"
                >
                  <Ionicons name="close" size={20} color={colors.ink} />
                </Pressable>
              </View>

              <View style={styles.expandedMapContainer}>
                <Svg width="100%" height="100%" viewBox="0 0 320 380" preserveAspectRatio="xMidYMid slice">
                  <Rect x="0" y="0" width="320" height="380" fill="#17382E" />

                  {/* Urban Park Sectors */}
                  <Rect x="20" y="24" width="110" height="84" rx="10" fill="#235141" />
                  <Rect x="164" y="20" width="136" height="92" rx="10" fill="#2A634D" />
                  <Rect x="22" y="142" width="108" height="110" rx="10" fill="#2A634D" />
                  <Rect x="166" y="144" width="134" height="98" rx="10" fill="#235141" />
                  <Rect x="24" y="278" width="120" height="80" rx="10" fill="#235141" />
                  <Rect x="172" y="270" width="124" height="86" rx="10" fill="#2A634D" />

                  {/* Radar Concentric Circles */}
                  <Circle cx="160" cy="190" r="55" fill="none" stroke="#84B596" strokeWidth="1" strokeDasharray="4 4" opacity={0.45} />
                  <Circle cx="160" cy="190" r="105" fill="none" stroke="#84B596" strokeWidth="1" strokeDasharray="4 4" opacity={0.35} />
                  <Circle cx="160" cy="190" r="150" fill="none" stroke="#84B596" strokeWidth="1" opacity={0.25} />

                  {/* Streets & Paths */}
                  <G stroke="#9CCEB0" strokeLinecap="round" opacity={0.78}>
                    <Line x1="0" y1="128" x2="320" y2="128" strokeWidth="8" />
                    <Line x1="146" y1="0" x2="146" y2="380" strokeWidth="8" />
                    <Line x1="0" y1="258" x2="320" y2="258" strokeWidth="6" />
                    <Path d="M40 0 L40 380" strokeWidth="3" opacity={0.45} />
                    <Path d="M270 0 L270 380" strokeWidth="3" opacity={0.45} />
                    <Path d="M60 180 Q146 160 240 205" fill="none" stroke={colors.amber} strokeWidth="3" strokeDasharray="6 6" opacity={0.65} />
                  </G>

                  {/* Nearby Specimen Pings */}
                  <Circle cx="92" cy="86" r="5" fill={colors.amber} />
                  <Circle cx="230" cy="212" r="5" fill={colors.scannerBlue} />
                  <Circle cx="215" cy="96" r="5" fill={colors.amber} />
                </Svg>

                {/* Pulsing Explorer Position */}
                <View style={styles.expandedCenterPin} pointerEvents="none">
                  <Animated.View style={[styles.expandedPingRing, radarPingStyle]} />
                  <View style={styles.expandedDotCore} />
                </View>

                {/* Coming Soon Badge */}
                <Animated.View entering={FadeIn.delay(150)} style={styles.comingSoonPill}>
                  <Ionicons name="sparkles" size={16} color={colors.amber} />
                  <Text style={styles.comingSoonText}>
                    Live Map Exploration — Coming Soon
                  </Text>
                </Animated.View>
              </View>

              <Text style={styles.helperCaption}>
                Urban habitats, active specimen hotspots, and walking trails will sync live with your GPS in the next release.
              </Text>
            </Animated.View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  miniCard: {
    width: 78,
    height: 78,
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.primary,
    backgroundColor: '#17382E',
    ...shadows.floating,
  },
  miniCenterDotWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniPingRing: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.scannerBlue,
  },
  miniDotCore: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.amber,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
  },
  northBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  northText: {
    fontFamily: fontFamilies.bold,
    fontSize: 9,
    fontWeight: '700',
    color: colors.amber,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(1, 22, 30, 0.72)',
    justifyContent: 'center',
    padding: spacing.page,
  },
  modalSafeArea: {
    width: '100%',
    alignItems: 'center',
  },
  expandedCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.outline,
    ...shadows.floating,
  },
  expandedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandedMapContainer: {
    height: 360,
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.primary,
    position: 'relative',
  },
  expandedCenterPin: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandedPingRing: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.scannerBlue,
  },
  expandedDotCore: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.amber,
    borderWidth: 3,
    borderColor: colors.surfaceCard,
  },
  comingSoonPill: {
    position: 'absolute',
    bottom: spacing.md,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.ink,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.secondary,
  },
  comingSoonText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 13,
    fontWeight: '600',
    color: colors.surface,
  },
  helperCaption: {
    ...typography.bodyMd,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
