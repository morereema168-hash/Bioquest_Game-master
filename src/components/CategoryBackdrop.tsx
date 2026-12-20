import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect, G, Defs, Pattern } from 'react-native-svg';
import Animated, { FadeIn } from 'react-native-reanimated';

interface CategoryBackdropProps {
  category: 'plant' | 'insect' | 'bird' | 'animal';
}

const THEME = {
  plant: {
    bg: '#EAF4E4',
    accent: '#5D8E52',
    soft: '#CDE3C3',
  },
  insect: {
    bg: '#FDECEC',
    accent: '#C94A4A',
    soft: '#F5C2C2',
  },
  bird: {
    bg: '#EEF2F5',
    accent: '#6F8B9C',
    soft: '#D4DFE6',
  },
  animal: {
    bg: '#FFF1DF',
    accent: '#D9822B',
    soft: '#F3D3AE',
  },
} as const;

export const CategoryBackdrop: React.FC<CategoryBackdropProps> = ({ category }) => {
  const t = THEME[category] ?? THEME.plant;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View key={category} entering={FadeIn.duration(350)} style={styles.fill}>
        <Svg width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
          <Rect x="0" y="0" width="400" height="800" fill={t.bg} />

          {category === 'plant' && (
            <G fill={t.soft} opacity={0.65}>
              {/* Leafy splashes around edges */}
              <Path d="M-20 80 C60 50, 120 90, 90 150 C40 170, -10 130, -20 80 Z" />
              <Path d="M420 120 C350 90, 290 140, 320 200 C370 210, 420 170, 420 120 Z" />
              <Path d="M-30 620 C50 580, 130 620, 110 700 C60 730, -10 690, -30 620 Z" />
              <Path d="M430 580 C350 560, 280 620, 320 680 C370 700, 430 650, 430 580 Z" />
              <Path d="M180 -10 C220 40, 250 80, 210 110 C170 90, 150 40, 180 -10 Z" />
              <Circle cx="330" cy="380" r="38" />
              <Circle cx="60" cy="420" r="46" />
            </G>
          )}

          {category === 'insect' && (
            <G fill={t.soft} opacity={0.7}>
              {/* Polka dots like ladybug */}
              {Array.from({ length: 10 }).map((_, row) =>
                Array.from({ length: 5 }).map((__, col) => (
                  <Circle
                    key={`dot-${row}-${col}`}
                    cx={30 + col * 90 + (row % 2 ? 45 : 0)}
                    cy={50 + row * 80}
                    r={row % 2 ? 12 : 18}
                  />
                ))
              )}
            </G>
          )}

          {category === 'bird' && (
            <G fill={t.accent} opacity={0.28}>
              {/* Flying bird silhouettes splash */}
              <Path d="M40 140 C60 120, 75 125, 90 135 C105 125, 120 120, 140 140 C115 145, 100 155, 90 150 C80 155, 65 145, 40 140 Z" />
              <Path d="M260 220 C280 200, 295 205, 310 215 C325 205, 340 200, 360 220 C335 225, 320 235, 310 230 C300 235, 285 225, 260 220 Z" />
              <Path d="M90 520 C110 500, 125 505, 140 515 C155 505, 170 500, 190 520 C165 525, 150 535, 140 530 C130 535, 115 525, 90 520 Z" />
              <Path d="M230 650 C250 630, 265 635, 280 645 C295 635, 310 630, 330 650 C305 655, 290 665, 280 660 C270 665, 255 655, 230 650 Z" />
            </G>
          )}

          {category === 'animal' && (
            <G fill={t.soft} opacity={0.65}>
              {/* Paw-print splashes */}
              {[
                { x: 70, y: 140 },
                { x: 320, y: 260 },
                { x: 90, y: 540 },
                { x: 300, y: 680 },
              ].map((p, idx) => (
                <G key={`paw-${idx}`} transform={`translate(${p.x} ${p.y})`}>
                  <Circle cx="0" cy="12" r="16" />
                  <Circle cx="-18" cy="-8" r="8" />
                  <Circle cx="0" cy="-14" r="8" />
                  <Circle cx="18" cy="-8" r="8" />
                </G>
              ))}
            </G>
          )}
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});