import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path, Polygon } from 'react-native-svg';
import { colors } from '../theme/tokens';

interface OwlEmblemProps {
  size?: number;
  pulseScanner?: boolean;
}

export const OwlEmblem: React.FC<OwlEmblemProps> = ({
  size = 120,
  pulseScanner = false,
}) => {
  const pulse = useSharedValue(1);
  const glowOpacity = useSharedValue(0.35);

  useEffect(() => {
    if (!pulseScanner) {
      pulse.value = 1;
      glowOpacity.value = 0.25;
      return;
    }

    pulse.value = withRepeat(
      withSequence(
        withTiming(1.24, { duration: 520, easing: Easing.out(Easing.quad) }),
        withTiming(0.96, { duration: 520, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );

    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 520, easing: Easing.out(Easing.quad) }),
        withTiming(0.25, { duration: 520, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );
  }, [pulseScanner, pulse, glowOpacity]);

  const scannerRingStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: glowOpacity.value,
  }));

  // Right eye center in 120x120 viewBox is (79, 58), radius ~18
  const rightEyeCenterX = (79 / 120) * size;
  const rightEyeCenterY = (58 / 120) * size;
  const pulseDiameter = (40 / 120) * size;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 120 120">
        {/* Outer shadow halo */}
        <Circle cx="60" cy="63" r="48" fill={colors.surfaceDim} opacity={0.45} />

        {/* Owl Head Silhouette with Ear Tufts */}
        <Path
          d="M25 32 L19 16 L41 26 C47 23 53 22 60 22 C67 22 73 23 79 26 L101 16 L95 32 C102 41 106 52 106 64 C106 90 86 106 60 106 C34 106 14 90 14 64 C14 52 18 41 25 32 Z"
          fill={colors.primary}
          stroke={colors.ink}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />

        {/* Subtle chest / facial disc accent */}
        <Path
          d="M27 72 C34 92 46 99 60 99 C74 99 86 92 93 72 C85 80 73 83 60 83 C47 83 35 80 27 72 Z"
          fill={colors.secondaryDeep}
          opacity={0.6}
        />

        {/* Brow V-ridge */}
        <Path
          d="M31 38 Q46 47 60 51 Q74 47 89 38"
          fill="none"
          stroke={colors.ink}
          strokeWidth={3}
          strokeLinecap="round"
        />

        {/* Left Eye: Cream #EFF6E0 */}
        <Circle
          cx="41"
          cy="58"
          r="17"
          fill={colors.surface}
          stroke={colors.ink}
          strokeWidth={3}
        />
        <Circle cx="42" cy="58" r="8.5" fill={colors.ink} />
        <Circle cx="45.5" cy="54.5" r="3" fill={colors.surfaceCard} />

        {/* Right Eye: Light-Blue #7CC6E8 Scanner Ring */}
        <Circle
          cx="79"
          cy="58"
          r="17"
          fill={colors.ink}
          stroke={colors.ink}
          strokeWidth={3}
        />
        <Circle
          cx="79"
          cy="58"
          r="13.5"
          fill="none"
          stroke={colors.scannerBlue}
          strokeWidth={3}
        />
        <Circle
          cx="79"
          cy="58"
          r="8.5"
          fill="none"
          stroke={colors.scannerBlue}
          strokeWidth={1.6}
          strokeDasharray="4 3"
        />
        <Circle cx="79" cy="58" r="4.5" fill={colors.scannerBlue} />
        <Circle cx="81.2" cy="55.8" r="1.6" fill={colors.surfaceCard} />

        {/* Scanner reticle ticks */}
        <G stroke={colors.scannerBlue} strokeWidth={1.8} strokeLinecap="round">
          <Path d="M79 41 L79 45" />
          <Path d="M79 71 L79 75" />
          <Path d="M62 58 L66 58" />
          <Path d="M92 58 L96 58" />
        </G>

        {/* Amber #F5BB00 Beak */}
        <Polygon
          points="51,69 69,69 60,84"
          fill={colors.amber}
          stroke={colors.ink}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        <Path
          d="M55 71 L60 77 L65 71"
          fill="none"
          stroke={colors.ink}
          strokeWidth={1.4}
          strokeLinecap="round"
          opacity={0.45}
        />
      </Svg>

      {/* Animated Scanner Ring Pulse Overlay aligned to Right Eye */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.scannerPulseRing,
          {
            width: pulseDiameter,
            height: pulseDiameter,
            borderRadius: pulseDiameter / 2,
            left: rightEyeCenterX - pulseDiameter / 2,
            top: rightEyeCenterY - pulseDiameter / 2,
          },
          scannerRingStyle,
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerPulseRing: {
    position: 'absolute',
    borderWidth: 2.5,
    borderColor: colors.scannerBlue,
  },
});
