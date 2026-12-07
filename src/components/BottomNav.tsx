import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';
import type { TabKey } from '../navigation/types';
import Icon, { type IconName } from './Icon';

interface BottomNavProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; icon: IconName }[] = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'explore', label: 'Explore', icon: 'explore' },
  { key: 'saved', label: 'Saved', icon: 'saved' },
];

const BottomNav: React.FC<BottomNavProps> = ({ active, onChange }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.nav,
        {
          backgroundColor: colors.navBg,
          borderColor: colors.glassBorder,
          bottom: 24 + insets.bottom,
          shadowColor: colors.glassShadow,
        },
      ]}>
      {TABS.map(tab => {
        const isActive = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
            onPress={() => onChange(tab.key)}
            style={[
              styles.item,
              isActive && { backgroundColor: colors.accent, paddingHorizontal: 20 },
            ]}>
            <Icon
              name={tab.icon}
              size={22}
              color={isActive ? colors.accentContrast : colors.muted}
            />
            {isActive ? (
              <Text style={[styles.label, { color: colors.accentContrast }]}>
                {tab.label}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  nav: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    shadowOpacity: 1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  item: {
    height: 48,
    minWidth: 48,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
});

export default BottomNav;
