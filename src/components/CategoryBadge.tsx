import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Category } from '../types';
import { spacing, fontSize, borderRadius } from '../constants/theme';

interface CategoryBadgeProps {
  category: Category;
  isSelected?: boolean;
  onPress?: () => void;
  size?: 'small' | 'medium';
}

const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  category,
  isSelected = false,
  onPress,
  size = 'small',
}) => {
  const { theme } = useTheme();
  const isSmall = size === 'small';

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.badge,
        isSmall ? styles.badgeSmall : styles.badgeMedium,
        {
          backgroundColor: isSelected ? category.color : category.color + '15',
          borderColor: category.color,
          borderWidth: isSelected ? 0 : 1,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: isSelected ? '#FFF' : category.color }]} />
      <Text
        style={[
          styles.text,
          isSmall ? styles.textSmall : styles.textMedium,
          { color: isSelected ? '#FFF' : category.color },
        ]}
        numberOfLines={1}
      >
        {category.name}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.full,
  },
  badgeSmall: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  badgeMedium: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: spacing.xs,
  },
  text: {
    fontWeight: '600',
  },
  textSmall: {
    fontSize: fontSize.xs,
  },
  textMedium: {
    fontSize: fontSize.sm,
  },
});

export default CategoryBadge;
