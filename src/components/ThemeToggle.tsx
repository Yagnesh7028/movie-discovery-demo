import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import Icon from './Icon';

const ThemeToggle: React.FC = () => {
  const { mode, setMode, colors } = useTheme();

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: colors.glassBg,
          borderColor: colors.glassBorder,
          shadowColor: colors.glassShadow,
        },
      ]}>
      <Pressable
        accessibilityLabel="Light mode"
        onPress={() => setMode('light')}
        style={[
          styles.button,
          mode === 'light' && { backgroundColor: colors.accent },
        ]}>
        <Icon
          name="sun"
          size={18}
          color={mode === 'light' ? colors.accentContrast : colors.muted}
        />
      </Pressable>
      <Pressable
        accessibilityLabel="Dark mode"
        onPress={() => setMode('dark')}
        style={[
          styles.button,
          mode === 'dark' && { backgroundColor: colors.accent },
        ]}>
        <Icon
          name="moon"
          size={18}
          color={mode === 'dark' ? colors.accentContrast : colors.muted}
        />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    borderRadius: 22,
    borderWidth: 1,
    padding: 3,
    height: 44,
    shadowOpacity: 1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  button: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ThemeToggle;
