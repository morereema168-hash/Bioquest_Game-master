import React, { useEffect, useState } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Ellipse,
  G,
  Path,
  Polygon,
  Rect,
} from 'react-native-svg';
import { colors } from '../theme/tokens';

function resolveParkBackground(): ImageSourcePropType | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('../../assets/images/urban_park_bg.png') as ImageSourcePropType;
  } catch {
    return null;
  }
}

const PARK_BG_SOURCE = resolveParkBackground();

/**
 * Clean coded SVG fallback rendered if assets/images/urban_park_bg.png
 * is missing or fails to load. Includes the urban skyline, diverse flowerbeds,
 * fountain, bench, dogs, cats, squirrels, birds, and insects.
 */
const CodedParkFallback: React.FC = () => (
  <Svg
    width="100%"
    height="100%"
    viewBox="0 0 390 600"
    preserveAspectRatio="xMidYMid slice"
    style={StyleSheet.absoluteFill}
  >
    {/* Sky */}
    <Rect x="0" y="0" width="390" height="600" fill="#CFE8F3" />
    <Circle cx="318" cy="84" r="34" fill="#FFF3C4" opacity={0.75} />

    {/* Urban City Skyline */}
    <G opacity={0.9}>
      <Rect x="18" y="156" width="54" height="150" rx="3" fill="#CBD5D8" />
      <Rect x="80" y="138" width="58" height="168" rx="3" fill="#B5C5CC" />
      <Rect x="148" y="110" width="44" height="196" rx="3" fill="#9BB3BF" />
      <Rect x="200" y="134" width="52" height="172" rx="3" fill="#AEBEC6" />
      <Rect x="256" y="160" width="96" height="146" rx="3" fill="#C9B39B" />
      {/* Clock Tower Accent */}
      <Rect x="282" y="140" width="38" height="32" rx="3" fill="#D5BE9F" />
      <Circle cx="301" cy="156" r="9" fill={colors.surfaceCard} stroke={colors.ink} strokeWidth="1.5" />
    </G>

    {/* Park Lawns & Winding Path */}
    <Path d="M0 290 Q180 268 390 292 L390 600 L0 600 Z" fill="#9BC385" />
    <Path d="M0 355 Q195 335 390 365 L390 600 L0 600 Z" fill="#88B572" />
    <Path
      d="M0 404 C95 376 175 378 210 342 C240 310 280 302 390 312 L390 338 C288 332 252 342 224 374 C185 415 95 418 0 442 Z"
      fill="#DFCFAF"
    />

    {/* Left Oak Tree & Branches */}
    <G>
      <Path d="M22 365 L26 140 L52 140 L58 365 Z" fill="#6F513B" />
      <Path d="M44 170 Q118 118 205 128" fill="none" stroke="#6F513B" strokeWidth="12" strokeLinecap="round" />
      <Circle cx="44" cy="116" r="56" fill="#4D7E4E" />
      <Circle cx="104" cy="94" r="46" fill="#5D8F59" />
      <Circle cx="168" cy="108" r="44" fill="#6B9E62" />
      <Circle cx="336" cy="200" r="54" fill="#4D7E4E" />
      <Rect x="348" y="242" width="18" height="110" fill="#6F513B" />
    </G>

    {/* Park Bench & Fountain/Birdbath */}
    <G>
      <Rect x="58" y="348" width="74" height="16" rx="3" fill="#9B673D" stroke={colors.ink} strokeWidth="1.4" />
      <Rect x="54" y="366" width="82" height="8" rx="2" fill="#82532E" stroke={colors.ink} strokeWidth="1.4" />
      <Path d="M64 374 L62 392 M126 374 L128 392" stroke={colors.ink} strokeWidth="3" strokeLinecap="round" />

      {/* Birdbath / Fountain */}
      <Rect x="152" y="352" width="10" height="28" rx="2" fill="#B8C2BD" stroke={colors.ink} strokeWidth="1.4" />
      <Ellipse cx="157" cy="350" rx="22" ry="7" fill="#CFD8D3" stroke={colors.ink} strokeWidth="1.4" />
      <Ellipse cx="157" cy="349" rx="17" ry="4.5" fill={colors.scannerBlue} />
    </G>

    {/* Diverse Flowerbeds (Foxgloves, Roses, Daisies, Lavender, Marigolds, Wildflowers) */}
    <G>
      {/* Left Flowerbed */}
      <Ellipse cx="68" cy="526" rx="84" ry="58" fill="#5D8E52" />
      {/* Foxglove spike */}
      <Path d="M36 475 L36 410" stroke="#3E6B3A" strokeWidth="3" />
      <Circle cx="36" cy="414" r="5" fill="#C77DFF" />
      <Circle cx="32" cy="426" r="5" fill="#D59BFF" />
      <Circle cx="40" cy="436" r="5" fill="#C77DFF" />
      {/* Roses */}
      <Circle cx="58" cy="505" r="8" fill="#F2849E" stroke={colors.ink} strokeWidth="1" />
      <Circle cx="76" cy="522" r="8" fill="#F497AE" stroke={colors.ink} strokeWidth="1" />
      {/* Daisies */}
      <Circle cx="94" cy="488" r="7" fill={colors.surfaceCard} />
      <Circle cx="94" cy="488" r="3" fill={colors.amber} />
      <Circle cx="114" cy="508" r="6" fill={colors.surfaceCard} />
      <Circle cx="114" cy="508" r="2.5" fill={colors.amber} />
      {/* Marigolds */}
      <Circle cx="102" cy="542" r="7" fill={colors.amber} />
      <Circle cx="48" cy="544" r="6" fill="#FF9F1C" />

      {/* Right Flowerbed */}
      <Ellipse cx="332" cy="532" rx="78" ry="56" fill="#5D8E52" />
      {/* Lavender */}
      <Path d="M352 496 L356 446 M362 500 L368 452" stroke="#4D7A49" strokeWidth="2.5" />
      <Ellipse cx="356" cy="450" rx="4" ry="12" fill="#9D75CB" />
      <Ellipse cx="367" cy="456" rx="4" ry="11" fill="#8C63BA" />
      {/* Wildflowers & Daisies */}
      <Circle cx="312" cy="506" r="7" fill={colors.surfaceCard} />
      <Circle cx="312" cy="506" r="3" fill={colors.amber} />
      <Circle cx="334" cy="526" r="7" fill="#FFD166" />
      <Circle cx="294" cy="538" r="6" fill="#FF99C8" />
    </G>

    {/* Wildlife: Hawk perched on high tree branch */}
    <G>
      <Ellipse cx="136" cy="112" rx="8" ry="14" fill="#7D5A44" stroke={colors.ink} strokeWidth="1.2" />
      <Circle cx="138" cy="96" r="5.5" fill="#8F6B54" stroke={colors.ink} strokeWidth="1.2" />
      <Polygon points="143,95 148,97 143,99" fill={colors.amber} />
    </G>

    {/* Squirrels on trunk & branch */}
    <G>
      <Ellipse cx="68" cy="210" rx="8" ry="6" fill="#B5653B" stroke={colors.ink} strokeWidth="1.2" />
      <Path d="M61 212 C52 206 54 194 62 195" fill="none" stroke="#B5653B" strokeWidth="4.5" strokeLinecap="round" />
      <Ellipse cx="38" cy="285" rx="5" ry="8" fill="#B5653B" stroke={colors.ink} strokeWidth="1.2" />
      <Ellipse cx="42" cy="365" rx="7" ry="5.5" fill="#B5653B" stroke={colors.ink} strokeWidth="1.2" />
    </G>

    {/* Sparrows perched on bench & fountain */}
    <G>
      <Ellipse cx="82" cy="343" rx="5" ry="3.5" fill="#6D513B" />
      <Ellipse cx="102" cy="343" rx="5" ry="3.5" fill="#5D4432" />
      <Ellipse cx="168" cy="343" rx="5.5" ry="3.5" fill={colors.primary} />
    </G>

    {/* Dogs: One large golden dog & one small puppy */}
    <G>
      {/* Large golden dog */}
      <Ellipse cx="236" cy="316" rx="12" ry="7" fill="#E3A146" stroke={colors.ink} strokeWidth="1.3" />
      <Circle cx="248" cy="308" r="6" fill="#E3A146" stroke={colors.ink} strokeWidth="1.3" />
      {/* Small puppy */}
      <Ellipse cx="152" cy="398" rx="7.5" ry="4.5" fill="#D58D45" stroke={colors.ink} strokeWidth="1.2" />
      <Circle cx="159" cy="393" r="4" fill="#D58D45" stroke={colors.ink} strokeWidth="1.2" />
    </G>

    {/* Three distinct Cats: Orange tabby, Black-and-white cat, Calico cat */}
    <G>
      {/* Black-and-white cat in bush */}
      <Circle cx="264" cy="382" r="7" fill={colors.ink} />
      <Ellipse cx="264" cy="390" rx="5.5" ry="5" fill={colors.surfaceCard} />
      {/* Orange tabby */}
      <Ellipse cx="308" cy="365" rx="9" ry="7" fill="#E68A3E" stroke={colors.ink} strokeWidth="1.2" />
      <Circle cx="306" cy="355" r="5.5" fill="#E68A3E" stroke={colors.ink} strokeWidth="1.2" />
      {/* Calico cat */}
      <Ellipse cx="232" cy="406" rx="8" ry="6" fill={colors.surfaceCard} stroke={colors.ink} strokeWidth="1.2" />
      <Circle cx="234" cy="404" r="3" fill="#E68A3E" />
      <Circle cx="228" cy="407" r="2.5" fill={colors.ink} />
    </G>

    {/* Pigeons pecking on the grass */}
    <G>
      <Ellipse cx="204" cy="436" rx="7" ry="4.5" fill="#7B8D98" stroke={colors.ink} strokeWidth="1.1" />
      <Ellipse cx="224" cy="448" rx="7" ry="4.5" fill="#6F808B" stroke={colors.ink} strokeWidth="1.1" />
      <Ellipse cx="242" cy="432" rx="6.5" ry="4" fill="#8A9CA7" stroke={colors.ink} strokeWidth="1.1" />
    </G>

    {/* Insects: Ladybug, Green Scarab Beetle & Butterflies */}
    <G>
      {/* Ladybug */}
      <Circle cx="316" cy="566" r="5.5" fill="#D93829" stroke={colors.ink} strokeWidth="1.1" />
      <Circle cx="314" cy="564" r="1.1" fill={colors.ink} />
      <Circle cx="318" cy="567" r="1.1" fill={colors.ink} />
      {/* Green Scarab Beetle */}
      <Ellipse cx="272" cy="552" rx="6" ry="4" fill="#3C9D5B" stroke={colors.ink} strokeWidth="1.1" />
      {/* Static Flowerbed Butterfly */}
      <Ellipse cx="150" cy="470" rx="6" ry="4" fill={colors.amber} stroke={colors.ink} strokeWidth="1" />
      <Ellipse cx="160" cy="470" rx="6" ry="4" fill={colors.amber} stroke={colors.ink} strokeWidth="1" />
    </G>
  </Svg>
);

export const UrbanGardenStage: React.FC = () => {
  const [imageFailed, setImageFailed] = useState(false);

  // Ambient animation shared values
  const cloudDrift1 = useSharedValue(0);
  const cloudDrift2 = useSharedValue(0);
  const fountainRipple1 = useSharedValue(0);
  const fountainRipple2 = useSharedValue(0);
  const butterfly1Phase = useSharedValue(0);
  const butterfly2Phase = useSharedValue(0);
  const bee1Phase = useSharedValue(0);
  const bee2Phase = useSharedValue(0);
  const wingBeat = useSharedValue(1);
  const pollenDrift1 = useSharedValue(0);
  const pollenDrift2 = useSharedValue(0);
  const pollenDrift3 = useSharedValue(0);

  useEffect(() => {
    // Soft drifting clouds across the upper sky
    cloudDrift1.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 14000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 14000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );

    cloudDrift2.value = withDelay(
      2500,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 18000, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 18000, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      )
    );

    // Gentle pulsing water ripples / shimmer over the park fountain
    fountainRipple1.value = withRepeat(
      withTiming(1, { duration: 2200, easing: Easing.out(Easing.quad) }),
      -1,
      false
    );
    fountainRipple2.value = withDelay(
      1100,
      withRepeat(
        withTiming(1, { duration: 2200, easing: Easing.out(Easing.quad) }),
        -1,
        false
      )
    );

    // Figure-8 paths (2*PI cycle) for butterflies & honeybees above the flowerbeds
    butterfly1Phase.value = withRepeat(
      withTiming(Math.PI * 2, { duration: 6400, easing: Easing.linear }),
      -1,
      false
    );
    butterfly2Phase.value = withRepeat(
      withTiming(Math.PI * 2, { duration: 7600, easing: Easing.linear }),
      -1,
      false
    );
    bee1Phase.value = withRepeat(
      withTiming(Math.PI * 2, { duration: 4800, easing: Easing.linear }),
      -1,
      false
    );
    bee2Phase.value = withRepeat(
      withTiming(Math.PI * 2, { duration: 5400, easing: Easing.linear }),
      -1,
      false
    );

    wingBeat.value = withRepeat(
      withSequence(
        withTiming(0.32, { duration: 170, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 170, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );

    // Floating pollen / petal particles
    pollenDrift1.value = withRepeat(
      withTiming(1, { duration: 6000, easing: Easing.inOut(Easing.sin) }),
      -1,
      false
    );
    pollenDrift2.value = withDelay(
      1800,
      withRepeat(
        withTiming(1, { duration: 7200, easing: Easing.inOut(Easing.sin) }),
        -1,
        false
      )
    );
    pollenDrift3.value = withDelay(
      3400,
      withRepeat(
        withTiming(1, { duration: 6600, easing: Easing.inOut(Easing.sin) }),
        -1,
        false
      )
    );
  }, []);

  const cloud1Style = useAnimatedStyle(() => ({
    transform: [{ translateX: cloudDrift1.value * 48 - 24 }],
  }));

  const cloud2Style = useAnimatedStyle(() => ({
    transform: [{ translateX: -cloudDrift2.value * 40 + 20 }],
  }));

  const ripple1Style = useAnimatedStyle(() => ({
    transform: [{ scale: 0.55 + fountainRipple1.value * 0.9 }],
    opacity: (1 - fountainRipple1.value) * 0.72,
  }));

  const ripple2Style = useAnimatedStyle(() => ({
    transform: [{ scale: 0.55 + fountainRipple2.value * 0.9 }],
    opacity: (1 - fountainRipple2.value) * 0.72,
  }));

  // True figure-8 paths: x = A * sin(t), y = B * sin(2t)
  const butterfly1Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: Math.sin(butterfly1Phase.value) * 32 },
      { translateY: Math.sin(butterfly1Phase.value * 2) * 14 },
      { scaleX: wingBeat.value },
    ],
  }));

  const butterfly2Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: Math.cos(butterfly2Phase.value) * 28 },
      { translateY: Math.sin(butterfly2Phase.value * 2) * 13 },
      { scaleX: wingBeat.value },
    ],
  }));

  const bee1Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: Math.sin(bee1Phase.value) * 22 },
      { translateY: Math.sin(bee1Phase.value * 2) * 10 },
    ],
  }));

  const bee2Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: Math.cos(bee2Phase.value) * 20 },
      { translateY: Math.sin(bee2Phase.value * 2) * 9 },
    ],
  }));

  const pollen1Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: -pollenDrift1.value * 65 },
      { translateX: Math.sin(pollenDrift1.value * Math.PI * 2) * 16 },
    ],
    opacity: Math.sin(pollenDrift1.value * Math.PI) * 0.85,
  }));

  const pollen2Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: -pollenDrift2.value * 74 },
      { translateX: Math.cos(pollenDrift2.value * Math.PI * 2) * 18 },
    ],
    opacity: Math.sin(pollenDrift2.value * Math.PI) * 0.8,
  }));

  const pollen3Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: -pollenDrift3.value * 58 },
      { translateX: Math.sin(pollenDrift3.value * Math.PI * 2) * 14 },
    ],
    opacity: Math.sin(pollenDrift3.value * Math.PI) * 0.78,
  }));

  const showImage = Boolean(PARK_BG_SOURCE) && !imageFailed;

  return (
    <View style={styles.stageRoot} pointerEvents="none">
      {/* Full-bleed Illustrated Park Background (or coded fallback) */}
      {showImage && PARK_BG_SOURCE ? (
        <Image
          source={PARK_BG_SOURCE}
          style={styles.backgroundImage}
          resizeMode="cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <CodedParkFallback />
      )}

      {/* Soft Drifting Clouds across the Upper Sky */}
      <Animated.View style={[styles.cloudLayerTop, cloud1Style]}>
        <Svg width="150" height="58" viewBox="0 0 150 58">
          <G fill={colors.surfaceCard} opacity={0.62}>
            <Ellipse cx="72" cy="34" rx="42" ry="14" />
            <Circle cx="52" cy="26" r="16" />
            <Circle cx="78" cy="22" r="20" />
            <Circle cx="102" cy="30" r="13" />
          </G>
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.cloudLayerMid, cloud2Style]}>
        <Svg width="126" height="48" viewBox="0 0 126 48">
          <G fill={colors.surfaceCard} opacity={0.52}>
            <Ellipse cx="62" cy="28" rx="34" ry="11" />
            <Circle cx="46" cy="22" r="13" />
            <Circle cx="68" cy="18" r="16" />
          </G>
        </Svg>
      </Animated.View>

      {/* Gentle Pulsing Water Ripples / Shimmer over the Park Fountain */}
      <View style={styles.fountainZone}>
        <Animated.View style={[styles.rippleRing, ripple1Style]} />
        <Animated.View style={[styles.rippleRingSecondary, ripple2Style]} />
      </View>

      {/* Figure-8 Butterflies & Honeybees above the Flowerbeds */}
      <Animated.View style={[styles.butterflyLeft, butterfly1Style]}>
        <Svg width="30" height="26" viewBox="0 0 30 26">
          <Ellipse cx="10" cy="10" rx="6.5" ry="5" fill="#F59E0B" stroke={colors.ink} strokeWidth="1.2" />
          <Ellipse cx="20" cy="10" rx="6.5" ry="5" fill="#F59E0B" stroke={colors.ink} strokeWidth="1.2" />
          <Ellipse cx="11" cy="16.5" rx="4.5" ry="3.8" fill={colors.amber} stroke={colors.ink} strokeWidth="1.1" />
          <Ellipse cx="19" cy="16.5" rx="4.5" ry="3.8" fill={colors.amber} stroke={colors.ink} strokeWidth="1.1" />
          <Rect x="14" y="6.5" width="2" height="13" rx="1" fill={colors.ink} />
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.butterflyRight, butterfly2Style]}>
        <Svg width="28" height="24" viewBox="0 0 30 26">
          <Ellipse cx="10" cy="10" rx="6.5" ry="5" fill={colors.scannerBlue} stroke={colors.ink} strokeWidth="1.2" />
          <Ellipse cx="20" cy="10" rx="6.5" ry="5" fill={colors.scannerBlue} stroke={colors.ink} strokeWidth="1.2" />
          <Ellipse cx="11" cy="16.5" rx="4.5" ry="3.8" fill="#BBE7FA" stroke={colors.ink} strokeWidth="1.1" />
          <Ellipse cx="19" cy="16.5" rx="4.5" ry="3.8" fill="#BBE7FA" stroke={colors.ink} strokeWidth="1.1" />
          <Rect x="14" y="6.5" width="2" height="13" rx="1" fill={colors.ink} />
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.beeLeft, bee1Style]}>
        <Svg width="22" height="18" viewBox="0 0 22 18">
          <Ellipse cx="9.5" cy="5" rx="3.5" ry="2.4" fill={colors.surfaceCard} opacity={0.85} />
          <Ellipse cx="13" cy="5" rx="3.5" ry="2.4" fill={colors.surfaceCard} opacity={0.85} />
          <Ellipse cx="11" cy="11" rx="5.5" ry="4" fill={colors.amber} stroke={colors.ink} strokeWidth="1.2" />
          <Path d="M9 7.5 L9 14.5 M12.5 7.5 L12.5 14.5" stroke={colors.ink} strokeWidth="1.5" />
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.beeRight, bee2Style]}>
        <Svg width="22" height="18" viewBox="0 0 22 18">
          <Ellipse cx="9.5" cy="5" rx="3.5" ry="2.4" fill={colors.surfaceCard} opacity={0.85} />
          <Ellipse cx="13" cy="5" rx="3.5" ry="2.4" fill={colors.surfaceCard} opacity={0.85} />
          <Ellipse cx="11" cy="11" rx="5.5" ry="4" fill={colors.amber} stroke={colors.ink} strokeWidth="1.2" />
          <Path d="M9 7.5 L9 14.5 M12.5 7.5 L12.5 14.5" stroke={colors.ink} strokeWidth="1.5" />
        </Svg>
      </Animated.View>

      {/* Floating Pollen & Petal Particles */}
      <Animated.View style={[styles.pollen1, pollen1Style]}>
        <View style={styles.pollenDotGold} />
      </Animated.View>
      <Animated.View style={[styles.pollen2, pollen2Style]}>
        <View style={styles.petalPink} />
      </Animated.View>
      <Animated.View style={[styles.pollen3, pollen3Style]}>
        <View style={styles.pollenDotCream} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  stageRoot: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  cloudLayerTop: {
    position: 'absolute',
    top: '8%',
    right: '14%',
  },
  cloudLayerMid: {
    position: 'absolute',
    top: '14%',
    left: '36%',
  },
  fountainZone: {
    position: 'absolute',
    top: '51%',
    left: '35%',
    width: 48,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rippleRing: {
    position: 'absolute',
    width: 34,
    height: 14,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: '#D6F3FF',
    backgroundColor: 'rgba(124, 198, 232, 0.22)',
  },
  rippleRingSecondary: {
    position: 'absolute',
    width: 28,
    height: 11,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: colors.surfaceCard,
  },
  butterflyLeft: {
    position: 'absolute',
    bottom: '20%',
    left: '22%',
  },
  butterflyRight: {
    position: 'absolute',
    bottom: '22%',
    right: '18%',
  },
  beeLeft: {
    position: 'absolute',
    bottom: '29%',
    left: '16%',
  },
  beeRight: {
    position: 'absolute',
    bottom: '16%',
    right: '24%',
  },
  pollen1: {
    position: 'absolute',
    bottom: '24%',
    left: '32%',
  },
  pollen2: {
    position: 'absolute',
    bottom: '28%',
    right: '30%',
  },
  pollen3: {
    position: 'absolute',
    bottom: '34%',
    left: '52%',
  },
  pollenDotGold: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#FFF0A8',
  },
  petalPink: {
    width: 6,
    height: 4,
    borderRadius: 3,
    backgroundColor: '#FFC2D4',
    transform: [{ rotate: '25deg' }],
  },
  pollenDotCream: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.surface,
  },
});
