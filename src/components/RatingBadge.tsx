import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fonts } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';
import { formatRating } from '../utils/format';
import Icon from './Icon';

interface RatingBadgeProps {
  value?: number | null;
  /**
   * - absolute: dark pill in the top-right corner of a poster.
   * - inline: star + number in the rating colour, for text rows.
   * - pill: glass pill used next to the title on the details screen.
   */
  position?: 'absolute' | 'inline' | 'pill';
}

const RatingBadge: React.FC<RatingBadgeProps> = ({
  value,
  position = 'absolute',
}) => {
  const { colors } = useTheme();

  if (position === 'inline') {
    return (
      <View style={styles.inline}>
        <Icon name="star" size={13} color={colors.rating} />
        <Text style={[styles.inlineText, { color: colors.rating }]}>
          {formatRating(value)}
        </Text>
      </View>
    );
  }

  if (position === 'pill') {
    return (
      <View
        style={[
          styles.pill,
          {
            backgroundColor: colors.glassBg,
            borderColor: colors.glassBorder,
            shadowColor: colors.glassShadow,
          },
        ]}>
        <Icon name="star" size={16} color={colors.rating} />
        <Text style={[styles.pillText, { color: colors.rating }]}>
          {formatRating(value)}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.badge, { backgroundColor: colors.badgeBg }]}>
      <Icon name="star" size={13} color="#FFFFFF" />
      <Text style={styles.badgeText}>{formatRating(value)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  inlineText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowOpacity: 1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  pillText: {
    fontFamily: fonts.bold,
    fontSize: 16,
  },
});

export default RatingBadge;
