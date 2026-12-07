import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleProp, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/ThemeProvider';
import { Accent, accents } from '@/theme/themes';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

/** A slow up-and-down bob. Stays still when the user asked for reduced motion. */
export function Float({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const y = useRef(new Animated.Value(0)).current;
  const [still, setStill] = useState(true);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setStill);
  }, []);

  useEffect(() => {
    if (still) return;
    const step = (toValue: number) =>
      Animated.timing(y, { toValue, duration: 1900, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' });
    const loop = Animated.sequence([Animated.delay(delay), Animated.loop(Animated.sequence([step(-6), step(0)]))]);
    loop.start();
    return () => loop.stop();
  }, [still, delay, y]);

  return <Animated.View style={[style, { transform: [{ translateY: y }] }]}>{children}</Animated.View>;
}

interface Props {
  icon: IconName;
  accent?: Accent;
  size?: number;
  /** Small icon in the dark dot, for example "close" on error screens. */
  mark?: IconName;
  style?: StyleProp<ViewStyle>;
}

/** Halo, tilted white tile and floating dots, drawn with views so it needs no image or SVG assets. */
export function Illustration({ icon, accent = 'red', size = 96, mark = 'checkmark', style }: Props) {
  const { theme } = useTheme();
  const { heroForeground, highlight, onHighlight } = theme.colors;
  const color = accents[accent];
  const u = size / 120;

  const circle = (d: number, x: number, y: number, background: string, opacity = 1): ViewStyle => ({
    position: 'absolute',
    width: d * u,
    height: d * u,
    borderRadius: (d * u) / 2,
    left: (x - d / 2) * u,
    top: (y - d / 2) * u,
    backgroundColor: background,
    opacity,
    alignItems: 'center',
    justifyContent: 'center',
  });

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width: size, height: size }, style]}
    >
      <View style={circle(104, 60, 62, color, 0.16)} />
      <View style={circle(76, 60, 62, color, 0.16)} />
      <Float style={{ position: 'absolute', left: 30 * u, top: 30 * u }}>
        <View
          style={{
            width: 60 * u,
            height: 60 * u,
            borderRadius: 18 * u,
            backgroundColor: heroForeground,
            // Keeps the tile visible on white cards.
            borderWidth: 1,
            borderColor: color + '40',
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ rotate: '-8deg' }],
          }}
        >
          <Ionicons name={icon} size={32 * u} color={color} />
        </View>
      </Float>
      <Float delay={500} style={circle(28, 98, 30, highlight)}>
        <Ionicons name="star" size={15 * u} color={onHighlight} />
      </Float>
      <Float delay={900} style={circle(24, 20, 88, onHighlight)}>
        <Ionicons name={mark} size={14 * u} color={heroForeground} />
      </Float>
      <View style={circle(10, 18, 30, theme.colors.badge)} />
      <View style={circle(12, 102, 90, theme.colors.success)} />
    </View>
  );
}
