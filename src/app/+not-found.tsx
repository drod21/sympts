import { Host, Image, Text, VStack } from '@expo/ui/swift-ui';
import { background, font, foregroundStyle, frame, padding, shapes } from '@expo/ui/swift-ui/modifiers';
import { router } from 'expo-router';
import { useColorScheme } from 'react-native';

import { FeedbackPressable } from '@/components/buttons/pressable';
import { Theme } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function NotFoundScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const palette = useTheme();

  return (
    <Host style={{ flex: 1 }} colorScheme={isDark ? 'dark' : 'light'} seedColor={palette.primary}>
      <VStack
        alignment="center"
        spacing={Theme.spacing.xl}
        modifiers={[
          frame({ maxWidth: Infinity, maxHeight: Infinity }),
          padding({ horizontal: Theme.spacing['6xl'] }),
          background(palette.surface, { ignoresSafeAreaEdges: 'all' }),
        ]}>
        <Image systemName="exclamationmark.triangle" size={32} color={palette.primary} />
        <Text
          modifiers={[
            font({ size: 20, weight: 'bold', design: 'rounded' }),
            foregroundStyle(palette.onSurface),
          ]}>
          Page not found
        </Text>
        <FeedbackPressable onPress={() => router.replace('/')}>
          <Text
            modifiers={[
              font({ size: 15, weight: 'semibold' }),
              foregroundStyle(palette.onPrimary),
              padding({ horizontal: Theme.spacing['5xl'], vertical: Theme.spacing.xl }),
              background(palette.primary, shapes.capsule()),
            ]}>
            Go Home
          </Text>
        </FeedbackPressable>
      </VStack>
    </Host>
  );
}
