import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

interface Props {
  value: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function ProgressBar({ value, color, style }: Props) {
  const { theme } = useTheme();
  const percent = Math.min(100, Math.max(0, value));
  const fill = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Width cannot use the native driver.
    Animated.timing(fill, { toValue: percent, duration: 700, useNativeDriver: false }).start();
  }, [fill, percent]);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[
        {
          height: theme.spacing.sm,
          borderRadius: theme.radii.full,
          backgroundColor: theme.colors.surfaceContainerHigh,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Animated.View
        style={{
          width: fill.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
          height: '100%',
          borderRadius: theme.radii.full,
          backgroundColor: color ?? theme.colors.brand,
        }}
      />
    </View>
  );
}
