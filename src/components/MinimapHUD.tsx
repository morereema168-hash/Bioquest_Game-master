import React, { useEffect } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { G, Line, Path, Rect } from 'react-native-svg';
import { colors, fontFamilies, radii, shadows } from '../theme/tokens';

interface MinimapHUDProps {
  onPress: () => void;
  pinnedCount?: number;
}

export const MinimapHUD: React.FC<MinimapHUDProps> = ({
  onPress,
  pinnedCount = 0,
}) => {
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
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={styles.wrapper}
      accessibilityRole="button"
      accessibilityLabel="Open Field Map"
    >
      <View style={styles.miniCard}>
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
            <Path
              d="M0 16 Q22 22 39 14 T80 20"
              fill="none"
              strokeWidth="1.4"
              opacity={0.55}
            />
            <Path d="M18 0 L18 80" strokeWidth="1.2" opacity={0.4} />
            <Path d="M62 0 L62 80" strokeWidth="1.2" opacity={0.4} />
          </G>
        </Svg>

        {/* Pulsing Explorer Location Dot */}
        <View style={styles.miniCenterDotWrap} pointerEvents="none">
          <Animated.View style={[styles.miniPingRing, radarPingStyle]} />
          <View style={styles.miniDotCore} />
        </View>

        {/* GTA-style North Badge */}
        <View style={styles.northBadge}>
          <Text style={styles.northText}>N</Text>
        </View>
      </View>

      {/* Pinned Specimens Count Badge */}
      {pinnedCount > 0 ? (
        <View style={styles.countBadge}>
          <Text style={styles.countText}>
            {pinnedCount > 99 ? '99+' : pinnedCount}
          </Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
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
  countBadge: {
    position: 'absolute',
    bottom: -6,
    left: -6,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: colors.amber,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  countText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    fontWeight: '700',
    color: colors.ink,
  },
});
