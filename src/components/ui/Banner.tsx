import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Accent } from '@/theme/themes';
import { Card } from './Card';
import { IconName, Illustration } from './Illustration';
import { Text } from './Text';

interface Props {
  accent: Accent;
  icon: IconName;
  title: string;
  message: string;
  style?: StyleProp<ViewStyle>;
}

/** Colour card with a short headline and an illustration, used at the top of a screen. */
export function Banner({ accent, icon, title, message, style }: Props) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  return (
    <Card tone="hero" accent={accent} style={[{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md }, style]}>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text variant="h3" color={colors.heroForeground}>
          {title}
        </Text>
        <Text variant="small" color={colors.heroForeground}>
          {message}
        </Text>
      </View>
      <Illustration icon={icon} accent={accent} size={88} />
    </Card>
  );
}
