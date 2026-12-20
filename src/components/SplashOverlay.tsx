import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, fontFamilies, spacing } from '../theme/tokens';
import { OwlEmblem } from './OwlEmblem';

interface SplashOverlayProps {
  onFinish: () => void;
}

const BRAND_LETTERS = ['B', 'I', 'O', 'Q', 'U', 'E', 'S', 'T'];

export const SplashOverlay: React.FC<SplashOverlayProps> = ({ onFinish }) => {
  const finishedRef = useRef(false);
  const owlScale = useSharedValue(0.45);
  const owlOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(26);
  const titleOpacity = useSharedValue(0);
  const containerOpacity = useSharedValue(1);

  const handleDone = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish();
  };

  useEffect(() => {
    // Logo appears after letters finish (~8 * 90ms = 720ms + buffer)
    owlOpacity.value = withDelay(
      760,
      withTiming(1, { duration: 360, easing: Easing.out(Easing.quad) })
    );
    owlScale.value = withDelay(760, withSpring(1, { damping: 12, stiffness: 150 }));

    // Tagline after logo
    titleOpacity.value = withDelay(
      1050,
      withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) })
    );
    titleTranslateY.value = withDelay(
      1050,
      withTiming(0, { duration: 460, easing: Easing.out(Easing.cubic) })
    );

    // Stay 3 seconds longer, then fade out into Home
    containerOpacity.value = withDelay(
      5200,
      withTiming(
        0,
        { duration: 420, easing: Easing.inOut(Easing.quad) },
        (finished) => {
          if (finished) {
            runOnJS(handleDone)();
          }
        }
      )
    );
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  const owlStyle = useAnimatedStyle(() => ({
    opacity: owlOpacity.value,
    transform: [{ scale: owlScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  return (
    <Animated.View style={[styles.overlay, containerStyle]} pointerEvents="auto">
      <View style={styles.content}>
        {/* Letter-by-letter B I O Q U E S T */}
        <View style={styles.lettersRow}>
          {BRAND_LETTERS.map((letter, index) => (
            <Animated.Text
              key={`${letter}-${index}`}
              entering={FadeInDown.delay(index * 90).duration(300)}
              style={styles.brandLetter}
            >
              {letter}
            </Animated.Text>
          ))}
        </View>

        {/* Owl logo pops in after letters */}
        <Animated.View style={[styles.owlWrapper, owlStyle]}>
          <OwlEmblem size={132} pulseScanner />
        </Animated.View>

        {/* Tagline */}
        <Animated.View style={[styles.titleBlock, titleStyle]}>
          <Text style={styles.brandSubtitle}>Quest into the Wild</Text>
        </Animated.View>
      </View>

      <Animated.View
        entering={FadeIn.delay(1150).duration(400)}
        style={styles.footerTag}
      >
        <View style={styles.dot} />
        <Text style={styles.footerText}>Urban Field Explorer</Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: spacing.page,
  },
  lettersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: spacing.md,
  },
  brandLetter: {
    fontFamily: fontFamilies.bold,
    fontSize: 38,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.5,
  },
  owlWrapper: {
    marginBottom: spacing.md,
  },
  titleBlock: {
    alignItems: 'center',
  },
  brandSubtitle: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    fontWeight: '600',
    color: colors.secondaryDeep,
    letterSpacing: 0.4,
  },
  footerTag: {
    position: 'absolute',
    bottom: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.scannerBlue,
  },
  footerText: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    fontWeight: '500',
    color: colors.outlineDeep,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});