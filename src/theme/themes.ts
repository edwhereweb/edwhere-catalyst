export type ColorTokens = {
  // Core
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  /** Edwhere red: links, progress and highlights. Main buttons use primary. */
  brand: string;
  brandForeground: string;
  brandLight: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  // Surface layers
  surface: string;
  surfaceContainer: string;
  surfaceContainerLow: string;
  surfaceContainerHigh: string;
  surfaceContainerLowest: string;
  onSurface: string;
  onSurfaceVariant: string;
  inverseSurface: string;
  inverseOnSurface: string;
  outlineVariant: string;
  // Hero cards and accents
  hero: string;
  heroForeground: string;
  heroMuted: string;
  highlight: string;
  onHighlight: string;
  // Semantic
  success: string;
  successForeground: string;
  successLight: string;
  warning: string;
  warningForeground: string;
  warningLight: string;
  info: string;
  infoForeground: string;
  infoLight: string;
  // Gamification
  xp: string;
  xpLight: string;
  streak: string;
  streakLight: string;
  badge: string;
  badgeLight: string;
};

// Same neutrals and red as edwhere-mobile and the LMS app shell.
const lightColors: ColorTokens = {
  background: '#f5f5f5',
  foreground: '#121212',
  card: '#ffffff',
  cardForeground: '#121212',
  popover: '#ffffff',
  popoverForeground: '#121212',
  primary: '#121212',
  primaryForeground: '#ffffff',
  brand: '#d60a0a',
  brandForeground: '#ffffff',
  brandLight: '#ffe9e9',
  secondary: '#121212',
  secondaryForeground: '#ffffff',
  muted: '#eeeeee',
  mutedForeground: '#636363',
  accent: '#eeeeee',
  accentForeground: '#121212',
  destructive: '#c81e1e',
  destructiveForeground: '#ffffff',
  border: '#e5e5e5',
  input: '#ffffff',
  ring: '#121212',
  surface: '#f5f5f5',
  surfaceContainer: '#eeeeee',
  surfaceContainerLow: '#fafafa',
  surfaceContainerHigh: '#e5e5e5',
  surfaceContainerLowest: '#ffffff',
  onSurface: '#121212',
  onSurfaceVariant: '#4a4a4a',
  inverseSurface: '#121212',
  inverseOnSurface: '#f5f5f5',
  outlineVariant: '#e5e5e5',
  hero: '#2a2080',
  heroForeground: '#ffffff',
  heroMuted: '#f1eefc',
  highlight: '#ffc83d',
  onHighlight: '#121212',
  success: '#047857',
  successForeground: '#ffffff',
  successLight: '#d1fae5',
  warning: '#a44a06',
  warningForeground: '#ffffff',
  warningLight: '#fef3c7',
  info: '#1d4ed8',
  infoForeground: '#ffffff',
  infoLight: '#dbeafe',
  xp: '#6d28d9',
  xpLight: '#ede9fe',
  streak: '#b43c0a',
  streakLight: '#fff1e6',
  badge: '#0e6c87',
  badgeLight: '#cffafe',
};

const darkColors: ColorTokens = {
  background: '#121212',
  foreground: '#f5f5f5',
  card: '#1a1a1a',
  cardForeground: '#f5f5f5',
  popover: '#1a1a1a',
  popoverForeground: '#f5f5f5',
  primary: '#f5f5f5',
  primaryForeground: '#121212',
  brand: '#ff5a59',
  brandForeground: '#1a0000',
  brandLight: '#3b0d0d',
  secondary: '#f5f5f5',
  secondaryForeground: '#121212',
  muted: '#262626',
  mutedForeground: '#a3a3a3',
  accent: '#262626',
  accentForeground: '#f5f5f5',
  destructive: '#ff8a80',
  destructiveForeground: '#3a0500',
  border: '#383838',
  input: '#1a1a1a',
  ring: '#f5f5f5',
  surface: '#121212',
  surfaceContainer: '#262626',
  surfaceContainerLow: '#1f1f1f',
  surfaceContainerHigh: '#303030',
  surfaceContainerLowest: '#0c0c0c',
  onSurface: '#f5f5f5',
  onSurfaceVariant: '#c4c4c4',
  inverseSurface: '#f5f5f5',
  inverseOnSurface: '#121212',
  outlineVariant: '#383838',
  hero: '#2a2080',
  heroForeground: '#ffffff',
  heroMuted: '#f1eefc',
  highlight: '#ffc83d',
  onHighlight: '#121212',
  success: '#34d399',
  successForeground: '#052e16',
  successLight: '#064e3b',
  warning: '#fbbf24',
  warningForeground: '#451a03',
  warningLight: '#5c2a0c',
  info: '#8abcfc',
  infoForeground: '#121212',
  infoLight: '#1e3a5f',
  xp: '#b7a2fb',
  xpLight: '#2e1065',
  streak: '#fb923c',
  streakLight: '#431407',
  badge: '#22d3ee',
  badgeLight: '#164e63',
};

/** Solid colours for feature cards, banners and covers. White text passes contrast on all of them. */
export const accents = {
  red: '#c00a0a',
  violet: '#5b21b6',
  blue: '#1d3fb0',
  teal: '#0d645c',
  orange: '#a03a0a',
  navy: '#2a2080',
  pink: '#a3154f',
} as const;

export type Accent = keyof typeof accents;

/** The same text always gets the same colour. */
export function accentFor(text: string): Accent {
  const names = Object.keys(accents) as Accent[];
  return names[Array.from(text).reduce((n, ch) => n + ch.charCodeAt(0), 0) % names.length];
}

export const themes = {
  light: lightColors,
  dark: darkColors,
};

export type ThemeMode = keyof typeof themes;
