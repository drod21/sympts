import {
  Button,
  Circle,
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
  aspectRatio,
  background,
  buttonStyle,
  clipShape,
  contentShape,
  font,
  foregroundStyle,
  frame,
  glassEffect,
  lineLimit,
  monospacedDigit,
  opacity,
  padding,
  resizable,
  scaleEffect,
  scrollIndicators,
  shadow,
  shapes,
  strokeBorder,
} from '@expo/ui/swift-ui/modifiers';
import { useQuery } from '@tanstack/react-query';
import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { Image as RNImage, useColorScheme } from 'react-native';

import { FeedbackPressable } from '@/components/buttons/pressable';
import { QuickLogBentoGrid } from '@/components/cards/bento';
import { Card } from '@/components/cards/card';
import {
  ALL_TODAY_COUNT_BASE,
  INITIAL_HIGHLIGHTS,
  SeverityColors,
  THIS_WEEK_DAYS,
  VIBE_OPTIONS,
  getCategoryMeta,
  getSeverityTint,
  type HealthEntry,
} from '@/constants/health-theme';
import { Theme } from '@/constants/theme';
import type { HealthCategoryId, SeverityLevel as ThemeSeverity, VibeOption } from '@/constants/types';
import { useTheme } from '@/hooks/use-theme';
import SymptsNativeModule, {
  EntryKind,
  SeverityLevels,
  type LogEntryRecord,
  type SeverityLevel,
} from '@modules/sympts-native';

const MASCOT_ASSET = require('@/assets/images/mascot_checkin.jpg');
const mascotUri = RNImage.resolveAssetSource(MASCOT_ASSET)?.uri;

function toNativeEntryKind(category: HealthCategoryId): EntryKind {
  switch (category) {
    case 'symptoms':
      return EntryKind.symptom;
    case 'meds':
      return EntryKind.medication;
    case 'food':
      return EntryKind.food;
    case 'activities':
      return EntryKind.activity;
    case 'period':
      return EntryKind.period;
  }
}

function fromNativeEntryKind(kind?: EntryKind): HealthCategoryId {
  switch (kind) {
    case EntryKind.medication:
      return 'meds';
    case EntryKind.food:
      return 'food';
    case EntryKind.activity:
      return 'activities';
    case EntryKind.period:
      return 'period';
    case EntryKind.symptom:
    default:
      return 'symptoms';
  }
}

function mapSeverity(level?: SeverityLevel | null): ThemeSeverity | undefined {
  switch (level) {
    case SeverityLevels.mild:
      return 'Mild';
    case SeverityLevels.moderate:
      return 'Moderate';
    case SeverityLevels.severe:
      return 'Severe';
    default:
      return undefined;
  }
}

function recordToHighlight(record: LogEntryRecord, index: number): HealthEntry {
  const time = record.timestampMs
    ? new Date(record.timestampMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';
  return {
    id: record.id ?? `native-${index}`,
    category: fromNativeEntryKind(record.kind),
    severity: mapSeverity(record.severity),
    time,
    title: record.title ?? 'Logged Entry',
    notes: record.notes || 'Stored locally via SwiftData.',
  };
}

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const palette = useTheme();

  const [selectedVibe, setSelectedVibe] = useState<VibeOption>('Steady');
  const [selectedDayId, setSelectedDayId] = useState<number>(26);

  const entriesQuery = useQuery({
    queryKey: ['entries'],
    queryFn: ({ signal }) => SymptsNativeModule?.listEntriesAsync(signal) ?? [],
    enabled: !!SymptsNativeModule,
  });

  const nativeEntries = entriesQuery.data ?? [];
  const highlights: readonly HealthEntry[] =
    nativeEntries.length > 0
      ? nativeEntries.slice(0, 3).map(recordToHighlight)
      : INITIAL_HIGHLIGHTS;

  const selectedDay = THIS_WEEK_DAYS.find((day) => day.id === selectedDayId) ?? THIS_WEEK_DAYS[6];
  const screenTitle = selectedDay.id === 26 ? 'Today' : selectedDay.fullDateLabel.split(',')[0];

  const totalTodayCount =
    nativeEntries.length > 0 ? nativeEntries.length : ALL_TODAY_COUNT_BASE;
  const symptomTodayCount =
    nativeEntries.length > 0
      ? nativeEntries.filter((entry) => entry.kind === EntryKind.symptom).length
      : highlights.filter((entry) => entry.category === 'symptoms').length;

  const openQuickLog = (category: HealthCategoryId = 'symptoms') => {
    router.push({
      pathname: '/quick-log',
      params: { kind: toNativeEntryKind(category) },
    });
  };

  const openExport = () => {
    router.push({
      pathname: '/export',
      params: { dateLabel: selectedDay.fullDateLabel, vibe: selectedVibe },
    });
  };

  return (
    <>
      <Stack.Screen.Title large>{screenTitle}</Stack.Screen.Title>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="calendar" onPress={() => router.navigate('/calendar')} />
        <Stack.Toolbar.Button icon="square.and.arrow.up" onPress={openExport} />
      </Stack.Toolbar>

      <Host style={{ flex: 1 }} colorScheme={isDark ? 'dark' : 'light'} seedColor={palette.primary}>
        <ZStack
          alignment="bottomTrailing"
          modifiers={[
            frame({ maxWidth: Infinity, maxHeight: Infinity }),
            background(palette.surface, { ignoresSafeAreaEdges: 'all' }),
          ]}>
          {/* Main Scrollable Content */}
          <ScrollView
            axes="vertical"
            showsIndicators={false}
            modifiers={[
              frame({ maxWidth: Infinity, maxHeight: Infinity }),
              scrollIndicators('hidden', 'vertical'),
            ]}>
            <VStack
              alignment="leading"
              spacing={Theme.spacing['6xl']}
              modifiers={[
                frame({ maxWidth: Infinity, alignment: 'leading' }),
                padding({
                  horizontal: Theme.spacing['3xl'],
                  top: Theme.spacing.md,
                  bottom: 96,
                }),
              ]}>
              {/* Date subtitle */}
              <Text
                modifiers={[
                  font({ size: 13, weight: 'medium' }),
                  foregroundStyle(palette.onSurfaceVariant),
                ]}>
                {selectedDay.fullDateLabel}
              </Text>

              {/* Friendly Daily Check-In Hero Card */}
              <Card spacing={Theme.spacing.xl}>
                <HStack
                  alignment="center"
                  spacing={Theme.spacing.xl}
                  modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>
                  {mascotUri ? (
                    <Image
                      uiImage={mascotUri}
                      modifiers={[
                        resizable(),
                        aspectRatio({ contentMode: 'fill' }),
                        scaleEffect(1.35),
                        frame({ width: 64, height: 64 }),
                        background(
                          'transparent',
                          shapes.roundedRectangle({ cornerRadius: Theme.ui.radius.control })
                        ),
                        clipShape('roundedRectangle', Theme.ui.radius.control),
                      ]}
                    />
                  ) : (
                    <ZStack
                      modifiers={[
                        frame({ width: 64, height: 64 }),
                        background(
                          palette.primaryContainer,
                          shapes.roundedRectangle({ cornerRadius: Theme.ui.radius.control })
                        ),
                      ]}>
                      <Image systemName="cup.and.saucer.fill" size={26} color={palette.primary} />
                    </ZStack>
                  )}

                  <VStack
                    alignment="leading"
                    spacing={3}
                    modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>
                    <Text
                      modifiers={[
                        font({ size: 20, weight: 'semibold', design: 'rounded' }),
                        foregroundStyle(palette.onSurface),
                        lineLimit(2),
                      ]}>
                      How’s your body feeling?
                    </Text>
                    <Text
                      modifiers={[
                        font({ size: 12, weight: 'regular' }),
                        foregroundStyle(palette.onSurfaceVariant),
                        lineLimit(2),
                      ]}>
                      Quick vibe check for Saturday morning.
                    </Text>
                  </VStack>
                </HStack>

                {/* Vibe Chips */}
                <ScrollView
                  axes="horizontal"
                  showsIndicators={false}
                  modifiers={[scrollIndicators('never', 'horizontal')]}>
                  <HStack alignment="center" spacing={Theme.spacing.sm}>
                    {VIBE_OPTIONS.map((vibe) => {
                      const isSelected = selectedVibe === vibe;
                      const chipBg = isSelected ? palette.primarySoft : palette.muted;
                      const chipBorder = isSelected ? palette.primaryBorder : palette.border;
                      const chipText = isSelected ? palette.onPrimaryContainer : palette.onSurface;

                      return (
                        <FeedbackPressable key={vibe} onPress={() => setSelectedVibe(vibe)}>
                          <Text
                            modifiers={[
                              font({ size: 12, weight: 'medium' }),
                              foregroundStyle(chipText),
                              padding({ horizontal: Theme.spacing.xl, vertical: Theme.spacing.sm }),
                              background(chipBg, shapes.capsule()),
                              strokeBorder({
                                content: chipBorder,
                                style: { lineWidth: Theme.borderWidth.thin },
                                shape: 'capsule',
                              }),
                              contentShape(shapes.capsule()),
                            ]}>
                            {vibe}
                          </Text>
                        </FeedbackPressable>
                      );
                    })}
                  </HStack>
                </ScrollView>
              </Card>

              {/* Quick Log Bento Grid */}
              <VStack
                alignment="leading"
                spacing={Theme.spacing.md}
                modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>
                <Text
                  modifiers={[
                    font({ size: 15, weight: 'semibold' }),
                    foregroundStyle(palette.onSurface),
                  ]}>
                  Quick Log
                </Text>

                <QuickLogBentoGrid
                  symptomTodayCount={symptomTodayCount}
                  onSelectCategory={openQuickLog}
                />
              </VStack>

              {/* This Week Strip */}
              <Card
                spacing={Theme.spacing.xl}
                modifiers={[
                  background(
                    'transparent',
                    shapes.roundedRectangle({ cornerRadius: Theme.ui.radius.control })
                  ),
                  glassEffect({
                    glass: {
                      variant: 'identity',
                      interactive: true,
                    },
                    shape: 'roundedRectangle',
                    cornerRadius: Theme.ui.radius.control,
                  }),
                  contentShape(shapes.roundedRectangle({ cornerRadius: Theme.ui.radius.control })),
                ]}>
                <HStack
                  alignment="center"
                  spacing={Theme.spacing.md}
                  modifiers={[frame({ maxWidth: Infinity })]}>
                  <Text
                    modifiers={[
                      font({ size: 15, weight: 'semibold' }),
                      foregroundStyle(palette.onSurface),
                    ]}>
                    This Week
                  </Text>
                  <Spacer />
                  <FeedbackPressable onPress={() => router.navigate('/calendar')}>
                    <HStack alignment="center" spacing={3}>
                      <Text
                        modifiers={[
                          font({ size: 12, weight: 'medium' }),
                          foregroundStyle(palette.primary),
                        ]}>
                        Full Calendar
                      </Text>
                      <Image systemName="chevron.right" size={11} color={palette.primary} />
                    </HStack>
                  </FeedbackPressable>
                </HStack>

                <HStack
                  alignment="center"
                  spacing={Theme.spacing.xs}
                  modifiers={[frame({ maxWidth: Infinity })]}>
                  {THIS_WEEK_DAYS.map((day) => {
                    const isSelected = day.id === selectedDayId;
                    return (
                      <FeedbackPressable
                        key={day.id}
                        onPress={() => setSelectedDayId(day.id)}
                        modifiers={[frame({ maxWidth: Infinity })]}>
                        <VStack
                          alignment="center"
                          spacing={5}
                          modifiers={[
                            frame({ maxWidth: Infinity }),
                            padding({ vertical: Theme.spacing.md, horizontal: Theme.spacing.xxs }),
                            ...(isSelected
                              ? [
                                  background(
                                    palette.primary,
                                    shapes.roundedRectangle({ cornerRadius: Theme.radius.md })
                                  ),
                                ]
                              : []),
                            contentShape(shapes.roundedRectangle({ cornerRadius: Theme.radius.md })),
                          ]}>
                          <Text
                            modifiers={[
                              font({ size: 12, weight: 'medium' }),
                              foregroundStyle(
                                isSelected ? palette.onPrimary : palette.onSurfaceVariant
                              ),
                            ]}>
                            {day.weekday}
                          </Text>
                          <Text
                            modifiers={[
                              font({
                                size: isSelected ? 15 : 14,
                                weight: isSelected ? 'semibold' : 'regular',
                              }),
                              monospacedDigit(),
                              foregroundStyle(isSelected ? palette.onPrimary : palette.onSurface),
                            ]}>
                            {day.dayNumber}
                          </Text>
                          <HStack alignment="center" spacing={Theme.spacing.xxs}>
                            {day.dots.map((dotColor, index) => (
                              <Circle
                                key={`${day.id}-dot-${index}`}
                                modifiers={[
                                  frame({ width: 6, height: 6 }),
                                  foregroundStyle(isSelected ? palette.onPrimary : dotColor),
                                  opacity(isSelected && index > 0 ? 0.75 : 1),
                                ]}
                              />
                            ))}
                          </HStack>
                        </VStack>
                      </FeedbackPressable>
                    );
                  })}
                </HStack>
              </Card>

              {/* Today's Highlights */}
              <VStack
                alignment="leading"
                spacing={Theme.spacing.xl}
                modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>
                <HStack
                  alignment="center"
                  spacing={Theme.spacing.md}
                  modifiers={[frame({ maxWidth: Infinity })]}>
                  <Text
                    modifiers={[
                      font({ size: 15, weight: 'semibold' }),
                      foregroundStyle(palette.onSurface),
                    ]}>
                    Today’s Highlights
                  </Text>
                  <Spacer />
                  <FeedbackPressable onPress={() => router.navigate('/log')}>
                    <Text
                      modifiers={[
                        font({ size: 12, weight: 'medium' }),
                        foregroundStyle(palette.primary),
                      ]}>
                      {`See all ${totalTodayCount}`}
                    </Text>
                  </FeedbackPressable>
                </HStack>

                {highlights.map((entry) => {
                  const categoryMeta = getCategoryMeta(entry.category);
                  return (
                    <Card key={entry.id} spacing={Theme.spacing.sm}>
                      <HStack
                        alignment="center"
                        spacing={Theme.spacing.md}
                        modifiers={[frame({ maxWidth: Infinity })]}>
                        <HStack alignment="center" spacing={Theme.spacing.md}>
                          <ZStack
                            modifiers={[
                              frame({ width: 28, height: 28 }),
                              background(
                                palette[categoryMeta.tintKey],
                                shapes.roundedRectangle({ cornerRadius: Theme.radius.md })
                              ),
                            ]}>
                            <Image
                              systemName={categoryMeta.symbol}
                              size={13}
                              color={categoryMeta.color}
                            />
                          </ZStack>

                          <Text
                            modifiers={[
                              font({ size: 12, weight: 'medium' }),
                              foregroundStyle(palette.onSurfaceVariant),
                            ]}>
                            {categoryMeta.fullLabel}
                          </Text>

                          {entry.severity ? (
                            <Text
                              modifiers={[
                                font({ size: 12, weight: 'medium' }),
                                foregroundStyle(SeverityColors[entry.severity]),
                                padding({ horizontal: Theme.spacing.md, vertical: 2 }),
                                background(
                                  getSeverityTint(palette, entry.severity),
                                  shapes.capsule()
                                ),
                              ]}>
                              {entry.severity}
                            </Text>
                          ) : null}
                        </HStack>

                        <Spacer />

                        <Text
                          modifiers={[
                            font({ size: 12, weight: 'medium', design: 'monospaced' }),
                            monospacedDigit(),
                            foregroundStyle(palette.onSurfaceVariant),
                          ]}>
                          {entry.time}
                        </Text>
                      </HStack>

                      <Text
                        modifiers={[
                          font({ size: 15, weight: 'semibold' }),
                          foregroundStyle(palette.onSurface),
                        ]}>
                        {entry.title}
                      </Text>

                      <Text
                        modifiers={[
                          font({ size: 14, weight: 'regular' }),
                          foregroundStyle(palette.onSurfaceVariant),
                        ]}>
                        {entry.notes}
                      </Text>
                    </Card>
                  );
                })}
              </VStack>

              {/* Subtle Privacy Footer */}
              <HStack
                alignment="center"
                spacing={Theme.spacing.sm}
                modifiers={[
                  frame({ maxWidth: Infinity, alignment: 'center' }),
                  padding({ top: Theme.spacing.xs }),
                ]}>
                <Image systemName="lock.fill" size={12} color={palette.onSurfaceVariant} />
                <Text
                  modifiers={[
                    font({ size: 12, weight: 'medium' }),
                    foregroundStyle(palette.onSurfaceVariant),
                  ]}>
                  Stored locally on device • iCloud synced
                </Text>
              </HStack>
            </VStack>
          </ScrollView>

          {/* Floating "+" Action Button */}
          <Button
            onPress={() => openQuickLog('symptoms')}
            modifiers={[
              buttonStyle('plain'),
              padding({ trailing: Theme.spacing['5xl'], bottom: Theme.spacing.md }),
              accessibilityLabel('Log Symptom'),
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
