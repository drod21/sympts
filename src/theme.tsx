import { type ReactNode } from 'react';
import {
		useColorScheme,
		View,
		type StyleProp,
		type ViewProps,
		type ViewStyle,
} from 'react-native';

// MARK: - Nordic Mist & Teal Design Tokens

function hexColor(value: number): string {
  return `#${value.toString(16).padStart(6, '0').toUpperCase()}`;
}

export type ColorSchemeName = 'light' | 'dark';

export type EntryKind = 'symptom' | 'medication' | 'food' | 'activity' | 'period';

export type SeverityLevel = 'mild' | 'moderate' | 'severe';

const lightColors = {
  background: hexColor(0xf4f7f9),
  surface: hexColor(0xffffff),
  surfaceSecondary: hexColor(0xebf0f4),
  border: hexColor(0xdce3ea),
  textPrimary: hexColor(0x1a2433),
  textSecondary: hexColor(0x526277),
  textTertiary: hexColor(0x7b8b9e),
  accent: hexColor(0x2e8b8b),
  accentSoft: hexColor(0xe3f2f2),
  onAccent: hexColor(0xffffff),
  severity: {
    mild: hexColor(0x2e8b8b),
    mildFill: hexColor(0xe6f4f4),
    moderate: hexColor(0x6c63ac),
    moderateFill: hexColor(0xefedf8),
    severe: hexColor(0xd46a6a),
    severeFill: hexColor(0xfaeded),
  },
  category: {
    symptom: hexColor(0x2e8b8b),
    symptomFill: hexColor(0xe6f4f4),
    medication: hexColor(0x6c63ac),
    medicationFill: hexColor(0xefedf8),
    food: hexColor(0xd69e36),
    foodFill: hexColor(0xfbf4e4),
    activity: hexColor(0x4a7c9b),
    activityFill: hexColor(0xe9f1f6),
    period: hexColor(0xa35c7a),
    periodFill: hexColor(0xf7ecf1),
  },
} as const;

const darkColors = {
  background: hexColor(0x121821),
  surface: hexColor(0x1d2532),
  surfaceSecondary: hexColor(0x252f3f),
  border: hexColor(0x2e3a4d),
  textPrimary: hexColor(0xf1f5f9),
  textSecondary: hexColor(0x94a3b8),
  textTertiary: hexColor(0x64748b),
  accent: hexColor(0x47b5b5),
  accentSoft: hexColor(0x1a353b),
  onAccent: hexColor(0x0d141c),
  severity: {
    mild: hexColor(0x47b5b5),
    mildFill: hexColor(0x172f34),
    moderate: hexColor(0x8f86d4),
    moderateFill: hexColor(0x25233b),
    severe: hexColor(0xe58080),
    severeFill: hexColor(0x362026),
  },
  category: {
    symptom: hexColor(0x47b5b5),
    symptomFill: hexColor(0x172f34),
    medication: hexColor(0x8f86d4),
    medicationFill: hexColor(0x25233b),
    food: hexColor(0xe5b352),
    foodFill: hexColor(0x332b1a),
    activity: hexColor(0x68a0c2),
    activityFill: hexColor(0x1b2b38),
    period: hexColor(0xc77a9b),
    periodFill: hexColor(0x331e29),
  },
} as const;

export type AppThemeColors = typeof lightColors | typeof darkColors;

export const AppTheme = {
  palettes: {
    light: lightColors,
    dark: darkColors,
  },
  Spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
  },
  Radius: {
    control: 12,
    card: 16,
    sheet: 24,
  },
} as const;

export function resolveColorScheme(scheme: string | null | undefined): ColorSchemeName {
  return scheme === 'dark' ? 'dark' : 'light';
}

export function colorsForScheme(scheme: string | null | undefined): AppThemeColors {
  return AppTheme.palettes[resolveColorScheme(scheme)];
}

export function useAppTheme(): AppThemeColors {
  return colorsForScheme(useColorScheme());
}

export function entryKindAccentColor(kind: EntryKind, colors: AppThemeColors): string {
  return colors.category[kind];
}

export function entryKindBadgeFill(kind: EntryKind, colors: AppThemeColors): string {
  switch (kind) {
    case 'symptom':
      return colors.category.symptomFill;
    case 'medication':
      return colors.category.medicationFill;
    case 'food':
      return colors.category.foodFill;
    case 'activity':
      return colors.category.activityFill;
    case 'period':
      return colors.category.periodFill;
  }
}

export function severityAccentColor(level: SeverityLevel, colors: AppThemeColors): string {
  return colors.severity[level];
}

export function severityFillColor(level: SeverityLevel, colors: AppThemeColors): string {
  switch (level) {
    case 'mild':
      return colors.severity.mildFill;
    case 'moderate':
      return colors.severity.moderateFill;
    case 'severe':
      return colors.severity.severeFill;
  }
}

export type ThemeCardProps = ViewProps & {
  padding?: number;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function ThemeCard({
  padding = AppTheme.Spacing.md,
  style,
  children,
  ...props
}: ThemeCardProps) {
  const colors = useAppTheme();

  return (
    <View
      style={[
        {
          padding,
          backgroundColor: colors.surface,
          borderRadius: AppTheme.Radius.card,
          borderCurve: 'continuous',
          borderWidth: 1,
          borderColor: colors.border,
        },
        style,
      ]}
      {...props}>
      {children}
    </View>
  );
}
