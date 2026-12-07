import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from './Text';

interface Props {
  tabs: { key: string; label: string }[];
  value: string;
  onChange: (key: string) => void;
}

/** Pill switch, as used on the Jobs and Labs screens. */
export function SegmentedTabs({ tabs, value, onChange }: Props) {
  const { theme } = useTheme();
  const { colors, spacing, radii } = theme;

  return (
    <View
      accessibilityRole="tablist"
      style={{ flexDirection: 'row', gap: spacing.xs, padding: spacing.xs, borderRadius: radii.full, backgroundColor: colors.muted }}
    >
      {tabs.map((tab) => {
        const selected = tab.key === value;
        return (
          <TouchableOpacity
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.key)}
            style={{
              flex: 1,
              minHeight: 40,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: radii.full,
              backgroundColor: selected ? colors.card : 'transparent',
            }}
          >
            <Text variant="button" color={selected ? colors.foreground : colors.mutedForeground}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
