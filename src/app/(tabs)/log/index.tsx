import {
  Button,
  HStack,
  Host,
  Image,
  ScrollView,
  Spacer,
  Text,
  VStack,
  ZStack,
} from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  background,
  buttonStyle,
  contentShape,
  font,
  foregroundStyle,
  frame,
  monospacedDigit,
  padding,
  scrollIndicators,
  shadow,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { useQuery } from '@tanstack/react-query';
import { Stack, router } from 'expo-router';
import { useColorScheme } from 'react-native';

import { Card } from '@/components/cards/card';
import {
  CategoryColors,
  type HealthPalette,
  SeverityColors,
  getSeverityTint,
} from '@/constants/health-theme';
import { Theme } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import SymptsNativeModule, {
  EntryKind,
  SeverityLevels,
  type SeverityLevel,
} from '@modules/sympts-native';

function formatTimestamp(ms?: number): string {
  const date = ms ? new Date(ms) : new Date();
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function kindMeta(kind: EntryKind | undefined, palette: HealthPalette) {
  switch (kind) {
    case EntryKind.medication:
      return {
        symbol: 'pills.fill' as const,
        color: CategoryColors.meds,
        tint: palette.moderateTint,
        label: 'Medication',
      };
    case EntryKind.food:
      return {
        symbol: 'fork.knife' as const,
        color: CategoryColors.food,
        tint: palette.foodTint,
        label: 'Food',
      };
    case EntryKind.activity:
      return {
        symbol: 'figure.walk' as const,
        color: CategoryColors.activities,
        tint: palette.activitiesTint,
        label: 'Activity',
      };
    case EntryKind.period:
      return {
        symbol: 'drop.fill' as const,
        color: CategoryColors.period,
        tint: palette.periodTint,
        label: 'Period',
      };
    case EntryKind.symptom:
    default:
      return {
        symbol: 'waveform.path.ecg' as const,
        color: CategoryColors.symptoms,
        tint: palette.mildTint,
        label: 'Symptom',
      };
  }
}

function mapSeverityLabel(level?: SeverityLevel | null) {
  switch (level) {
    case SeverityLevels.mild:
      return 'Mild';
    case SeverityLevels.moderate:
      return 'Moderate';
    case SeverityLevels.severe:
      return 'Severe';
    default:
      return null;
  }
}

export default function LogScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const palette = useTheme();

  const entries = useQuery({
    queryKey: ['entries'],
    queryFn: ({ signal }) => SymptsNativeModule?.listEntriesAsync(signal) ?? [],
    enabled: !!SymptsNativeModule,
  });

  const openQuickLog = () => {
    router.push('/quick-log');
  };

  return (
    <>
      <Stack.Screen.Title large>Log</Stack.Screen.Title>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="plus" onPress={openQuickLog} />
      </Stack.Toolbar>

      <Host style={{ flex: 1 }} colorScheme={isDark ? 'dark' : 'light'} seedColor={palette.primary}>
        <ZStack
          alignment="bottomTrailing"
          modifiers={[
            frame({ maxWidth: Infinity, maxHeight: Infinity }),
            background(palette.surface, { ignoresSafeAreaEdges: 'all' }),
          ]}>
          <ScrollView
            axes="vertical"
            showsIndicators={false}
            modifiers={[
              frame({ maxWidth: Infinity, maxHeight: Infinity }),
              scrollIndicators('hidden', 'vertical'),
            ]}>
            <VStack
              alignment="leading"
              spacing={Theme.spacing.xl}
              modifiers={[
                frame({ maxWidth: Infinity, alignment: 'leading' }),
                padding({
                  horizontal: Theme.spacing['3xl'],
                  top: Theme.spacing.md,
                  bottom: 96,
                }),
              ]}>
              <Text
                modifiers={[
                  font({ size: 13, weight: 'regular' }),
                  foregroundStyle(palette.onSurfaceVariant),
                ]}>
                {`${entries.data?.length ?? 0} entries stored locally via SwiftData`}
              </Text>

              {entries.data?.map((entry, idx) => {
                const meta = kindMeta(entry.kind, palette);
                const severityLabel = mapSeverityLabel(entry.severity);
                return (
                  <Card key={entry.id ?? `row-${idx}`} spacing={6}>
                    <HStack
                      alignment="center"
                      spacing={8}
                      modifiers={[frame({ maxWidth: Infinity })]}>
                      <ZStack
                        modifiers={[
                          frame({ width: 28, height: 28 }),
                          background(meta.tint, shapes.circle()),
                        ]}>
                        <Image systemName={meta.symbol} size={13} color={meta.color} />
                      </ZStack>
                      <Text
                        modifiers={[
                          font({ size: 12, weight: 'medium' }),
                          foregroundStyle(palette.onSurfaceVariant),
                        ]}>
                        {meta.label}
                      </Text>
                      {severityLabel ? (
                        <Text
                          modifiers={[
                            font({ size: 12, weight: 'medium' }),
                            foregroundStyle(SeverityColors[severityLabel]),
                            padding({ horizontal: 8, vertical: 2 }),
                            background(getSeverityTint(palette, severityLabel), shapes.capsule()),
                          ]}>
                          {severityLabel}
                        </Text>
                      ) : null}
                      <Spacer />
                      <Text
                        modifiers={[
                          font({ size: 12, weight: 'medium', design: 'monospaced' }),
                          monospacedDigit(),
                          foregroundStyle(palette.onSurfaceVariant),
                        ]}>
                        {formatTimestamp(entry.timestampMs)}
                      </Text>
                    </HStack>
                    <Text
                      modifiers={[
                        font({ size: 15, weight: 'semibold' }),
                        foregroundStyle(palette.onSurface),
                      ]}>
                      {entry.title ?? ''}
                    </Text>
                    {entry.notes ? (
                      <Text
                        modifiers={[
                          font({ size: 13, weight: 'regular' }),
                          foregroundStyle(palette.onSurfaceVariant),
                        ]}>
                        {entry.notes}
                      </Text>
                    ) : null}
                  </Card>
                );
              })}
            </VStack>
          </ScrollView>

          <Button
            onPress={openQuickLog}
            modifiers={[
              buttonStyle('plain'),
              padding({ trailing: Theme.spacing['5xl'], bottom: Theme.spacing.md }),
              accessibilityLabel('Open Quick Log'),
            ]}>
            <ZStack
              modifiers={[
                frame({ width: Theme.target.native.fab, height: Theme.target.native.fab }),
                background(palette.primary, shapes.circle()),
                shadow({ radius: 10, x: 0, y: 4, color: '#00000033' }),
                contentShape(shapes.circle()),
              ]}>
              <Image systemName="plus" size={Theme.iconSize.lg} color={palette.onPrimary} />
            </ZStack>
          </Button>
        </ZStack>
      </Host>
    </>
  );
}
