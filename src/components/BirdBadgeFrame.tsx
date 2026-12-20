import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import Svg, { Circle, Path, Defs, LinearGradient, Stop, G } from 'react-native-svg';
import { colors, fontFamilies } from '../theme/tokens';

interface BirdBadgeFrameProps {
  size?: number;
  initials?: string | null;
  photoUri?: string | null;
  frameStyle?: 'classic' | 'gold' | 'emerald' | 'bronze';
  onPress?: () => void;
}

const FRAME_COLORS: Record<string, { ring: string; silverLight: string; silverDark: string; outline: string }> = {
  classic: { ring: colors.primary, silverLight: '#F4F7F8', silverDark: '#8A9BA2', outline: '#3D4F55' },
  gold: { ring: '#D4A017', silverLight: '#FFF6D6', silverDark: '#C7952C', outline: '#6B4E00' },
  emerald: { ring: '#2E7D32', silverLight: '#E8F5E9', silverDark: '#5C9E6B', outline: '#1B5E20' },
  bronze: { ring: '#8D5524', silverLight: '#F4E0CE', silverDark: '#A86E3B', outline: '#4A2C12' },
};

export const BirdBadgeFrame: React.FC<BirdBadgeFrameProps> = ({
  size = 56,
  initials,
  photoUri,
  frameStyle = 'classic',
  onPress,
}) => {
  const palette = FRAME_COLORS[frameStyle] || FRAME_COLORS.classic;
  const badgeSize = size * 0.58;
  const badgeBottomOverlap = -(badgeSize * 0.32);

  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.container, { width: size, height: size }]}
    >
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={palette.ring} stopOpacity="1" />
            <Stop offset="100%" stopColor={palette.ring} stopOpacity="0.75" />
          </LinearGradient>
        </Defs>
        <Circle cx="50" cy="50" r="47" fill="url(#ringGrad)" />
        <Circle cx="50" cy="50" r="42" fill={colors.surfaceCard} />
      </Svg>

      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          style={[
            styles.avatarImg,
            {
              width: size * 0.76,
              height: size * 0.76,
              borderRadius: (size * 0.76) / 2,
            },
          ]}
        />
      ) : (
        <View
          style={[
            styles.initialsCircle,
            {
              width: size * 0.76,
              height: size * 0.76,
              borderRadius: (size * 0.76) / 2,
            },
          ]}
        >
          <Text style={[styles.initialsText, { fontSize: size * 0.26 }]}>
            {initials || ''}
          </Text>
        </View>
      )}

      {/* Silver Flying Bird Badge — no white disc, free-standing metallic bird */}
      <View
        style={[
          styles.birdBadgeWrap,
          {
            width: badgeSize,
            height: badgeSize * 0.78,
            bottom: badgeBottomOverlap,
          },
        ]}
        pointerEvents="none"
      >
        <Svg width="100%" height="100%" viewBox="0 0 64 50">
          <Defs>
            <LinearGradient id="silverWing" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={palette.silverLight} />
              <Stop offset="55%" stopColor="#C7D3D8" />
              <Stop offset="100%" stopColor={palette.silverDark} />
            </LinearGradient>
            <LinearGradient id="silverBody" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#E8EEF0" />
              <Stop offset="100%" stopColor={palette.silverDark} />
            </LinearGradient>
          </Defs>

          {/* Dark outline for contrast against any background */}
          <G stroke={palette.outline} strokeWidth="2.4" strokeLinejoin="round">
            {/* Left swept wing */}
            <Path
              d="M30 25 C23 18, 15 12, 6 8 C9 16, 15 23, 22 27 C24 28, 27 27, 30 25 Z"
              fill="url(#silverWing)"
            />
            {/* Right swept wing */}
            <Path
              d="M34 25 C41 18, 49 12, 58 8 C55 16, 49 23, 42 27 C40 28, 37 27, 34 25 Z"
              fill="url(#silverWing)"
            />
            {/* Central body & tail */}
            <Path
              d="M26 26 C28 22, 36 22, 38 26 L35 36 L40 43 L32 37 L24 43 L29 36 Z"
              fill="url(#silverBody)"
            />
            {/* Small head & beak */}
            <Circle cx="32" cy="22" r="4.5" fill="url(#silverBody)" />
            <Path d="M36 21 L41 22 L36 24 Z" fill={palette.silverLight} />
          </G>

          {/* Metallic highlight on wings */}
          <Path
            d="M27 24 C22 19, 16 14, 9 10"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.75"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <Path
            d="M37 24 C42 19, 48 14, 55 10"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.75"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </Svg>
      </View>
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: {
    position: 'absolute',
  },
  initialsCircle: {
    position: 'absolute',
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    fontFamily: fontFamilies.bold,
    fontWeight: '700',
    color: colors.surface,
  },
  birdBadgeWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});