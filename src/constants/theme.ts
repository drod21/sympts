/**
 * App theme tokens combining Nordic Mist & Teal / Stitch Vespera Health palettes
 * with shared spacing, radius, and border scales.
 */

import '@/global.css';

import { Platform } from 'react-native';

import { HealthPalettes } from './health-theme';
import { BorderWidth, IconSize, Opacity, Radius, Space, Target } from './scale';
import { UiColor } from './surface';

export const Colors = {
  light: {
    ...HealthPalettes.light,
    card: HealthPalettes.light.surfaceContainerLowest,
    border: HealthPalettes.light.outlineVariant,
    borderSubtle: HealthPalettes.light.outlineVariant,
    muted: HealthPalettes.light.surfaceContainerLow,
    primarySoft: HealthPalettes.light.primaryContainer,
    primaryBorder: HealthPalettes.light.primary,
    text: HealthPalettes.light.onSurface,
    background: HealthPalettes.light.surface,
    backgroundElement: HealthPalettes.light.surfaceContainerLowest,
    backgroundSelected: HealthPalettes.light.surfaceContainerLow,
    textSecondary: HealthPalettes.light.onSurfaceVariant,
  },
  dark: {
    ...HealthPalettes.dark,
    card: HealthPalettes.dark.surfaceContainerLowest,
    border: HealthPalettes.dark.outlineVariant,
    borderSubtle: HealthPalettes.dark.outlineVariant,
    muted: HealthPalettes.dark.surfaceContainerHigh,
    primarySoft: HealthPalettes.dark.primaryContainer,
    primaryBorder: HealthPalettes.dark.primary,
    text: HealthPalettes.dark.onSurface,
    background: HealthPalettes.dark.surface,
    backgroundElement: HealthPalettes.dark.surfaceContainerLowest,
    backgroundSelected: HealthPalettes.dark.surfaceContainerLow,
    textSecondary: HealthPalettes.dark.onSurfaceVariant,
  },
} as const;

export type ThemeColors = (typeof Colors)['light'] | (typeof Colors)['dark'];
export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Theme = {
  ...Colors,
  ...UiColor,
  spacing: Space,
  radius: Radius,
  borderWidth: BorderWidth,
  opacity: Opacity,
  iconSize: IconSize,
  target: Target,
  ui: {
    radius: {
      control: 12,
      card: 16,
      sheet: 24,
    },
  },
} as const;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
