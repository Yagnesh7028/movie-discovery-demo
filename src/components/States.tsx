import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { fonts } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';
import Icon from './Icon';
import type { IconName } from './Icon';

export const LoadingState: React.FC<{ label?: string }> = ({
  label = 'Loading…',
}) => {
  const { colors } = useTheme();
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
    </View>
  );
};

export const ErrorState: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.center}>
      <View style={[styles.iconCircle, { backgroundColor: colors.chipBg }]}>
        <Icon name="close" size={22} color={colors.muted} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>
        Something went wrong
      </Text>
      <Text style={[styles.message, { color: colors.muted }]}>{message}</Text>
      {onRetry ? (
        <Text
          onPress={onRetry}
          style={[styles.retry, { color: colors.accent }]}>
          Try again
        </Text>
      ) : null}
    </View>
  );
};

export const EmptyState: React.FC<{
  icon?: IconName;
  title: string;
  message?: string;
}> = ({ icon = 'saved', title, message }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.center}>
      <View style={[styles.iconCircle, { backgroundColor: colors.chipBg }]}>
        <Icon name={icon} size={26} color={colors.muted} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {message ? (
        <Text style={[styles.message, { color: colors.muted }]}>{message}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 17,
    marginBottom: 6,
    textAlign: 'center',
  },
  message: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  label: {
    fontFamily: fonts.regular,
    marginTop: 12,
    fontSize: 14,
  },
  retry: {
    fontFamily: fonts.bold,
    marginTop: 18,
    fontSize: 15,
  },
});
