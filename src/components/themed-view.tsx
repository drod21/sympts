import { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Host } from '@expo/ui';
import { View, type ViewProps } from 'react-native';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  type?: ThemeColor;
};

export function ThemedView({
  style,
  lightColor: _lightColor,
  darkColor: _darkColor,
  type,
  ...otherProps
}: ThemedViewProps) {
  const theme = useTheme();

  return <View style={[{ backgroundColor: theme[type ?? 'background'] }, style]} {...otherProps} />;
}

export function ThemedHost({
  style,
  matchContents,
  type,
  ...otherProps
}: ThemedViewProps & { matchContents?: boolean }) {
  const theme = useTheme();

  return (
    <Host
      style={[{ backgroundColor: theme[type ?? 'background'] }, style]}
      matchContents={matchContents}
      {...otherProps}
    />
  );
}
