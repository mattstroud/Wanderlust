import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CategoryType } from '@/types';
import { CATEGORY_COLORS, CATEGORY_LABELS, CATEGORY_ICONS, RADIUS, FONT_SIZE } from '@/constants/theme';

interface Props {
  category: CategoryType;
  size?: 'sm' | 'md';
}

export function CategoryBadge({ category, size = 'md' }: Props) {
  const color = CATEGORY_COLORS[category] ?? CATEGORY_COLORS.other;
  const label = CATEGORY_LABELS[category] ?? 'Other';
  const icon = CATEGORY_ICONS[category] ?? '📍';
  const isSmall = size === 'sm';

  return (
    <View style={[styles.badge, { backgroundColor: color + '20', borderColor: color + '60' }, isSmall && styles.badgeSm]}>
      <Text style={[styles.icon, isSmall && styles.iconSm]}>{icon}</Text>
      <Text style={[styles.label, { color }, isSmall && styles.labelSm]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    gap: 4,
    alignSelf: 'flex-start',
  },
  badgeSm: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  icon: {
    fontSize: FONT_SIZE.sm,
  },
  iconSm: {
    fontSize: FONT_SIZE.xs,
  },
  label: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  labelSm: {
    fontSize: FONT_SIZE.xs,
  },
});
