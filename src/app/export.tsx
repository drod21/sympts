import { Button, HStack, Host, Image, ShareLink, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { background, font, foregroundStyle, frame, padding, shapes } from '@expo/ui/swift-ui/modifiers';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useColorScheme } from 'react-native';

import { Theme } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import SymptsNativeModule from '@modules/sympts-native';

export default function ExportSheetRoute() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const palette = useTheme();
  const { dateLabel, vibe } = useLocalSearchParams<{ dateLabel?: string; vibe?: string }>();

  const entriesQuery = useQuery({
    queryKey: ['entries'],
    queryFn: ({ signal }) => SymptsNativeModule?.listEntriesAsync(signal) ?? [],
    enabled: !!SymptsNativeModule,
  });

  const resolvedDate = dateLabel || 'Saturday, Dec 26';
  const resolvedVibe = vibe || 'Steady';
  const rows = (entriesQuery.data ?? [])
    .slice(0, 10)
    .map((entry) => {
      const time = entry.timestampMs
        ? new Date(entry.timestampMs).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
        : '';
      const sev = entry.severity ? ` (${entry.severity})` : '';
      return `• [${time}] ${entry.kind ?? 'entry'}${sev}: ${entry.title ?? ''}${entry.notes ? ` — ${entry.notes}` : ''}`;
    })
    .join('\n');

  const summaryText = `Vespera Health — ${resolvedDate}\nDaily Check-In: ${resolvedVibe}\n\nHighlights:\n${rows || 'No entries logged yet.'}`;

  return (
    <Host style={{ flex: 1 }} colorScheme={isDark ? 'dark' : 'light'} seedColor={palette.primary}>
      <VStack
        alignment="leading"
        spacing={Theme.spacing['3xl']}
        modifiers={[
          frame({ maxWidth: Infinity, maxHeight: Infinity, alignment: 'topLeading' }),
          padding({ all: Theme.spacing['5xl'] }),
          background(palette.surface, { ignoresSafeAreaEdges: 'all' }),
        ]}>
        <HStack alignment="center" modifiers={[frame({ maxWidth: Infinity })]}>
          <Text
            modifiers={[
              font({ size: 20, weight: 'bold', design: 'rounded' }),
              foregroundStyle(palette.onSurface),
            ]}>
            Export Health Data
          </Text>
          <Spacer />
          <Button
            role="close"
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/');
              }
            }}
          />
        </HStack>

        <Text
          modifiers={[
            font({ size: 14, weight: 'regular' }),
            foregroundStyle(palette.onSurfaceVariant),
          ]}>
          Share a clean summary of your {resolvedDate} check-in and logged highlights. All data
          remains private on your device until you choose to share it.
        </Text>

        <ShareLink
          item={summaryText}
          subject={`Vespera Health — ${resolvedDate}`}
          modifiers={[frame({ maxWidth: Infinity })]}>
          <HStack
            alignment="center"
            spacing={Theme.spacing.md}
            modifiers={[
              frame({ maxWidth: Infinity }),
              padding({ vertical: Theme.spacing['2xl'] }),
              background(palette.primary, shapes.roundedRectangle({ cornerRadius: 14 })),
            ]}>
            <Image systemName="square.and.arrow.up" size={Theme.iconSize.sm} color={palette.onPrimary} />
            <Text
              modifiers={[
                font({ size: 15, weight: 'semibold' }),
                foregroundStyle(palette.onPrimary),
              ]}>
              Share Daily Summary
            </Text>
          </HStack>
        </ShareLink>
      </VStack>
    </Host>
  );
}
