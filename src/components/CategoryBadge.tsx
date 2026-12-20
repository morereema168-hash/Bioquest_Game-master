import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, radii, spacing } from '../theme/tokens';
import { SpeciesCategory } from '../types';

const CATEGORY_META: Record<
  SpeciesCategory,
  {
    icon: keyof typeof Ionicons.glyphMap;
    bg: string;
    fg: string;
    border: string;
  }
> = {
  Plant: {
    icon: 'leaf',
    bg: '#E3F2E6',
    fg: '#1C5E32',
    border: '#A7D3B3',
  },
  Bird: {
    icon: 'paper-plane',
    bg: '#E3F3FB',
    fg: '#0D5275',
    border: '#99D2EE',
  },
  Insect: {
    icon: 'bug',
    bg: '#FFF4D6',
    fg: '#8A5E00',
    border: '#F5BB00',
  },
  Animal: {
    icon: 'paw',
    bg: '#EBE7E1',
    fg: '#4A3928',
    border: '#C9B9A6',
  },
};

interface CategoryBadgeProps {
  category: SpeciesCategory;
  compact?: boolean;
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  category,
  compact = false,
}) => {
  const meta = CATEGORY_META[category];
  return (
    <View
      style={[
        styles.badge,
        compact && styles.compact,
        { backgroundColor: meta.bg, borderColor: meta.border },
      ]}
    >
      <Ionicons name={meta.icon} size={compact ? 11 : 13} color={meta.fg} />
      <Text style={[styles.label, compact && styles.compactLabel, { color: meta.fg }]}>
        {category}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  compact: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  label: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 12,
    fontWeight: '600',
  },
  compactLabel: {
    fontSize: 11,
  },
});
