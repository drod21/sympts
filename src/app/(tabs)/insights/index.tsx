import {
  Capsule,
  Circle,
  HStack,
  Host,
  Image,
  ProgressView,
  Rectangle,
  RoundedRectangle,
  ScrollView,
  Spacer,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import {
  background,
  contentShape,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  monospacedDigit,
  padding,
  progressViewStyle,
  scrollIndicators,
  shapes,
  strokeBorder,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { useColorScheme } from 'react-native';

import { FeedbackPressable } from '@/components/buttons/pressable';
import { Card } from '@/components/cards/card';
import {
  INSIGHTS_BY_RANGE,
  INSIGHTS_COLORS,
  INSIGHTS_RANGES,
  type InsightsRange,
  SYMPTOM_FILTERS,
  type SymptomFilter,
  filterTrendBars,
  getFilteredTakeaway,
} from '@/constants/insights-data';
import { Theme } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function InsightsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const palette = useTheme();

  const [selectedRange, setSelectedRange] = useState<InsightsRange>('7D');
  const [selectedFilter, setSelectedFilter] = useState<SymptomFilter>('All Symptoms');

  const snapshot = INSIGHTS_BY_RANGE[selectedRange];
  const visibleBars = filterTrendBars(snapshot.bars, selectedFilter);
  const takeawayText = getFilteredTakeaway(snapshot, selectedRange, selectedFilter);

  const cycleTint = isDark ? INSIGHTS_COLORS.dustyPlumTintDark : INSIGHTS_COLORS.dustyPlumTintLight;
  const cycleBorder = isDark
    ? INSIGHTS_COLORS.dustyPlumBorderDark
    : INSIGHTS_COLORS.dustyPlumBorderLight;

  return (
    <>
      <Stack.Screen.Title large>Insights</Stack.Screen.Title>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="slider.horizontal.3" title={selectedFilter}>
          {SYMPTOM_FILTERS.map((filter) => (
            <Stack.Toolbar.MenuAction
              key={filter}
              isOn={selectedFilter === filter}
              onPress={() => setSelectedFilter(filter)}>
              {filter}
            </Stack.Toolbar.MenuAction>
          ))}
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>

      <Host style={{ flex: 1 }} colorScheme={isDark ? 'dark' : 'light'} seedColor={palette.primary}>
        <ScrollView
          axes="vertical"
          showsIndicators={false}
          modifiers={[
            frame({ maxWidth: Infinity, maxHeight: Infinity }),
            background(palette.surface, { ignoresSafeAreaEdges: 'all' }),
            scrollIndicators('hidden', 'vertical'),
          ]}>
          <VStack
            alignment="leading"
            spacing={Theme.spacing['3xl']}
            modifiers={[
              frame({ maxWidth: Infinity, alignment: 'leading' }),
              padding({
                horizontal: Theme.spacing['3xl'],
                top: Theme.spacing.md,
                bottom: 100,
              }),
            ]}>
            {/* 1. Segmented Timeframe Picker ("7D", "30D", "90D") + Active Filter Indicator */}
            <VStack
              alignment="leading"
              spacing={Theme.spacing.md}
              modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>
              {selectedFilter !== 'All Symptoms' ? (
                <HStack alignment="center" spacing={Theme.spacing.sm}>
                  <Text
                    modifiers={[
                      font({ size: 12, weight: 'medium' }),
                      foregroundStyle(palette.primary),
                      padding({ horizontal: 10, vertical: 4 }),
                      background(palette.mildTint, shapes.capsule()),
                    ]}>
                    {`Filter: ${selectedFilter}`}
                  </Text>
                  <FeedbackPressable onPress={() => setSelectedFilter('All Symptoms')}>
                    <Text
                      modifiers={[
                        font({ size: 12, weight: 'medium' }),
                        foregroundStyle(palette.onSurfaceVariant),
                      ]}>
                      Clear
                    </Text>
                  </FeedbackPressable>
                </HStack>
              ) : null}

              <HStack
                alignment="center"
                spacing={Theme.spacing.xs}
                modifiers={[
                  frame({ maxWidth: Infinity }),
                  padding({ all: Theme.spacing.xs }),
                  background(palette.muted, shapes.capsule()),
                  strokeBorder({
                    content: palette.border,
                    style: { lineWidth: Theme.borderWidth.thin },
                    shape: 'capsule',
                  }),
                ]}>
                {INSIGHTS_RANGES.map((range) => {
                  const isSelected = selectedRange === range;
                  return (
                    <FeedbackPressable
                      key={range}
                      onPress={() => setSelectedRange(range)}
                      accessibilityLabel={`Show ${range} timeframe`}
                      modifiers={[frame({ maxWidth: Infinity })]}>
                      <Text
                        modifiers={[
                          font({ size: 13, weight: isSelected ? 'semibold' : 'medium' }),
                          monospacedDigit(),
                          foregroundStyle(isSelected ? palette.onSurface : palette.onSurfaceVariant),
                          frame({ maxWidth: Infinity }),
                          padding({ vertical: 7 }),
                          ...(isSelected
                            ? [
                                background(palette.card, shapes.capsule()),
                                strokeBorder({
                                  content: palette.border,
                                  style: { lineWidth: Theme.borderWidth.thin },
                                  shape: 'capsule',
                                }),
                              ]
                            : []),
                          contentShape(shapes.capsule()),
                        ]}>
                        {range}
                      </Text>
                    </FeedbackPressable>
                  );
                })}
              </HStack>
            </VStack>

            {/* 2. Symptom Trend Card */}
            <Card spacing={Theme.spacing.xl}>
              <HStack
                alignment="center"
                spacing={Theme.spacing.md}
                modifiers={[frame({ maxWidth: Infinity })]}>
                <Text
                  modifiers={[
                    font({ size: 16, weight: 'semibold' }),
                    foregroundStyle(palette.onSurface),
                  ]}>
                  Symptom Trend
                </Text>
                <Spacer />
                <Text
                  modifiers={[
                    font({ size: 12, weight: 'medium' }),
                    monospacedDigit(),
                    foregroundStyle(palette.onSurfaceVariant),
                  ]}>
                  {snapshot.periodLabel}
                </Text>
              </HStack>

              {/* Stacked Severity Bar Timeline Chart */}
              <VStack alignment="leading" spacing={0} modifiers={[frame({ maxWidth: Infinity })]}>
                <HStack
                  alignment="bottom"
                  spacing={Theme.spacing.md}
                  modifiers={[
                    frame({ maxWidth: Infinity }),
                    padding({ top: Theme.spacing.md, bottom: Theme.spacing.md }),
                  ]}>
                  {visibleBars.map((bar) => {
                    const hasData = bar.mild > 0 || bar.moderate > 0 || bar.severe > 0;
                    return (
                      <VStack
                        key={bar.id}
                        alignment="center"
                        spacing={Theme.spacing.sm}
                        modifiers={[frame({ maxWidth: Infinity })]}>
                        <VStack
                          alignment="center"
                          spacing={2}
                          modifiers={[frame({ width: 20, height: 96, alignment: 'bottom' })]}>
                          <Spacer />
                          {hasData ? (
                            <>
                              {bar.severe > 0 ? (
                                <RoundedRectangle
                                  cornerRadius={4}
                                  modifiers={[
                                    frame({ width: 20, height: bar.severe }),
                                    foregroundStyle(INSIGHTS_COLORS.severe),
                                  ]}
                                />
                              ) : null}
                              {bar.moderate > 0 ? (
                                <RoundedRectangle
                                  cornerRadius={4}
                                  modifiers={[
                                    frame({ width: 20, height: bar.moderate }),
                                    foregroundStyle(INSIGHTS_COLORS.moderate),
                                  ]}
                                />
                              ) : null}
                              {bar.mild > 0 ? (
                                <RoundedRectangle
                                  cornerRadius={4}
                                  modifiers={[
                                    frame({ width: 20, height: bar.mild }),
                                    foregroundStyle(INSIGHTS_COLORS.mild),
                                  ]}
                                />
                              ) : null}
                            </>
                          ) : (
                            <Capsule
                              modifiers={[
                                frame({ width: 20, height: 8 }),
                                foregroundStyle(palette.muted),
                              ]}
                            />
                          )}
                        </VStack>

                        <Text
                          modifiers={[
                            font({ size: 12, weight: 'medium' }),
                            foregroundStyle(palette.onSurfaceVariant),
                          ]}>
                          {bar.label}
                        </Text>
                      </VStack>
                    );
                  })}
                </HStack>

                <Rectangle
                  modifiers={[
                    frame({ maxWidth: Infinity, minHeight: 1, maxHeight: 1 }),
                    foregroundStyle(palette.border),
                  ]}
                />
              </VStack>

              {/* Compact 3-dot Legend */}
              <HStack alignment="center" spacing={Theme.spacing['3xl']}>
                <HStack alignment="center" spacing={Theme.spacing.sm}>
                  <Circle
                    modifiers={[
                      frame({ width: 10, height: 10 }),
                      foregroundStyle(INSIGHTS_COLORS.mild),
                    ]}
                  />
                  <Text
                    modifiers={[
                      font({ size: 12, weight: 'medium' }),
                      foregroundStyle(palette.onSurfaceVariant),
                    ]}>
                    Mild
                  </Text>
                </HStack>

                <HStack alignment="center" spacing={Theme.spacing.sm}>
                  <Circle
                    modifiers={[
                      frame({ width: 10, height: 10 }),
                      foregroundStyle(INSIGHTS_COLORS.moderate),
                    ]}
                  />
                  <Text
                    modifiers={[
                      font({ size: 12, weight: 'medium' }),
                      foregroundStyle(palette.onSurfaceVariant),
                    ]}>
                    Moderate
                  </Text>
                </HStack>

                <HStack alignment="center" spacing={Theme.spacing.sm}>
                  <Circle
                    modifiers={[
                      frame({ width: 10, height: 10 }),
                      foregroundStyle(INSIGHTS_COLORS.severe),
                    ]}
                  />
                  <Text
                    modifiers={[
                      font({ size: 12, weight: 'medium' }),
                      foregroundStyle(palette.onSurfaceVariant),
                    ]}>
                    Severe
                  </Text>
                </HStack>
              </HStack>

              {/* Plain-English Takeaway */}
              <Text
                modifiers={[
                  font({ size: 14, weight: 'regular' }),
                  foregroundStyle(palette.onSurface),
                ]}>
                {takeawayText}
              </Text>
            </Card>

            {/* 3. Common Contexts Card ("What you were doing") */}
            <Card spacing={Theme.spacing.xl}>
              <VStack alignment="leading" spacing={Theme.spacing.xxs}>
                <Text
                  modifiers={[
                    font({ size: 16, weight: 'semibold' }),
                    foregroundStyle(palette.onSurface),
                  ]}>
                  What you were doing
                </Text>
                <Text
                  modifiers={[
                    font({ size: 13, weight: 'regular' }),
                    foregroundStyle(palette.onSurfaceVariant),
                  ]}>
                  Contexts most often logged alongside symptoms
                </Text>
              </VStack>

              <VStack
                alignment="leading"
                spacing={Theme.spacing.xl}
                modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>
                {snapshot.contexts.map((context) => (
                  <VStack
                    key={context.id}
                    alignment="leading"
                    spacing={Theme.spacing.sm}
                    modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>
                    <HStack
                      alignment="center"
                      spacing={Theme.spacing.md}
                      modifiers={[frame({ maxWidth: Infinity })]}>
                      <HStack
                        alignment="center"
                        spacing={Theme.spacing.sm}
                        modifiers={[
                          padding({ horizontal: 10, vertical: 4 }),
                          background(palette[context.tintKey], shapes.capsule()),
                        ]}>
                        <Circle
                          modifiers={[
                            frame({ width: 8, height: 8 }),
                            foregroundStyle(context.color),
                          ]}
                        />
                        <Text
                          modifiers={[
                            font({ size: 13, weight: 'medium' }),
                            foregroundStyle(palette.onSurface),
                          ]}>
                          {context.label}
                        </Text>
                      </HStack>

                      <Spacer />

                      <Text
                        modifiers={[
                          font({ size: 13, weight: 'medium' }),
                          monospacedDigit(),
                          foregroundStyle(palette.onSurfaceVariant),
                        ]}>
                        {`${context.count}x`}
                      </Text>
                    </HStack>

                    <ProgressView
                      value={context.progress}
                      modifiers={[
                        progressViewStyle('linear'),
                        tint(context.color),
                        frame({ maxWidth: Infinity }),
                      ]}
                    />
                  </VStack>
                ))}
              </VStack>
            </Card>

            {/* 4. Top Symptoms & Meds Row */}
            <HStack
              alignment="top"
              spacing={Theme.spacing.xl}
              modifiers={[frame({ maxWidth: Infinity })]}>
              {/* Left Card: Top 3 Logged Symptoms */}
              <Card
                spacing={Theme.spacing.xl}
                modifiers={[frame({ maxWidth: Infinity, minHeight: 196, alignment: 'topLeading' })]}>
                <HStack alignment="center" spacing={Theme.spacing.sm}>
                  <Image systemName="waveform.path.ecg" size={16} color={INSIGHTS_COLORS.mild} />
                  <Text
                    modifiers={[
                      font({ size: 16, weight: 'semibold' }),
                      foregroundStyle(palette.onSurface),
                      lineLimit(1),
                    ]}>
                    Symptoms
                  </Text>
                </HStack>

                <VStack
                  alignment="leading"
                  spacing={Theme.spacing.lg}
                  modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>
                  {snapshot.topSymptoms.map((symptom) => (
                    <HStack
                      key={symptom.name}
                      alignment="center"
                      spacing={Theme.spacing.xs}
                      modifiers={[frame({ maxWidth: Infinity })]}>
                      <Text
                        modifiers={[
                          font({ size: 13, weight: 'regular' }),
                          foregroundStyle(palette.onSurface),
                          lineLimit(1),
                        ]}>
                        {symptom.name}
                      </Text>
                      <Spacer />
                      <Text
                        modifiers={[
                          font({ size: 12, weight: 'semibold' }),
                          monospacedDigit(),
                          foregroundStyle(palette.primary),
                          padding({ horizontal: 8, vertical: 2 }),
                          background(palette.mildTint, shapes.capsule()),
                        ]}>
                        {`${symptom.count}`}
                      </Text>
                    </HStack>
                  ))}
                </VStack>
              </Card>

              {/* Right Card: Medications & Doses */}
              <Card
                spacing={Theme.spacing.xl}
                modifiers={[frame({ maxWidth: Infinity, minHeight: 196, alignment: 'topLeading' })]}>
                <HStack alignment="center" spacing={Theme.spacing.sm}>
                  <Image systemName="pills.fill" size={16} color={INSIGHTS_COLORS.moderate} />
                  <Text
                    modifiers={[
                      font({ size: 16, weight: 'semibold' }),
                      foregroundStyle(palette.onSurface),
                      lineLimit(1),
                    ]}>
                    Medications
                  </Text>
                </HStack>

                <VStack
                  alignment="leading"
                  spacing={Theme.spacing.md}
                  modifiers={[frame({ maxWidth: Infinity, alignment: 'leading' })]}>
                  {snapshot.medications.map((med) => (
                    <HStack
                      key={med.name}
                      alignment="center"
                      spacing={Theme.spacing.xs}
                      modifiers={[frame({ maxWidth: Infinity })]}>
                      <VStack alignment="leading" spacing={1}>
                        <Text
                          modifiers={[
                            font({ size: 13, weight: 'regular' }),
                            foregroundStyle(palette.onSurface),
                            lineLimit(1),
                          ]}>
                          {med.name}
                        </Text>
                        <Text
                          modifiers={[
                            font({ size: 11, weight: 'medium' }),
                            monospacedDigit(),
                            foregroundStyle(palette.onSurfaceVariant),
                            lineLimit(1),
                          ]}>
                          {med.dosage}
                        </Text>
                      </VStack>
                      <Spacer />
                      <Text
                        modifiers={[
                          font({ size: 12, weight: 'semibold' }),
                          monospacedDigit(),
                          foregroundStyle(INSIGHTS_COLORS.moderate),
                        ]}>
                        {`${med.count}x`}
                      </Text>
                    </HStack>
                  ))}
                </VStack>
              </Card>
            </HStack>

            {/* 5. Cycle Overlap Card */}
            <VStack
              alignment="leading"
              spacing={Theme.spacing.md}
              modifiers={[
                frame({ maxWidth: Infinity, alignment: 'leading' }),
                padding({ all: Theme.spacing['3xl'] }),
                background(
                  cycleTint,
                  shapes.roundedRectangle({
                    cornerRadius: Theme.ui.radius.card,
                    roundedCornerStyle: 'continuous',
                  })
                ),
                strokeBorder({
                  content: cycleBorder,
                  style: { lineWidth: Theme.borderWidth.thin },
                  shape: 'roundedRectangle',
                  cornerRadius: Theme.ui.radius.card,
                }),
              ]}>
              <HStack
                alignment="center"
                spacing={Theme.spacing.md}
                modifiers={[frame({ maxWidth: Infinity })]}>
                <HStack alignment="center" spacing={Theme.spacing.md}>
                  <Image systemName="drop.fill" size={16} color={INSIGHTS_COLORS.dustyPlum} />
                  <Text
                    modifiers={[
                      font({ size: 16, weight: 'semibold' }),
                      foregroundStyle(palette.onSurface),
                    ]}>
                    Cycle Overlap
                  </Text>
                </HStack>
                <Spacer />
                <Text
                  modifiers={[
                    font({ size: 12, weight: 'medium' }),
                    monospacedDigit(),
                    foregroundStyle(palette.onSurfaceVariant),
                  ]}>
                  {snapshot.cycleWindow}
                </Text>
              </HStack>

              <Text
                modifiers={[
                  font({ size: 14, weight: 'regular' }),
                  foregroundStyle(palette.onSurface),
                ]}>
                {snapshot.cycleSummary}
              </Text>
            </VStack>

            {/* 6. Privacy Caption */}
            <HStack
              alignment="center"
              spacing={Theme.spacing.sm}
              modifiers={[
                frame({ maxWidth: Infinity, alignment: 'center' }),
                padding({ top: Theme.spacing.xs, bottom: Theme.spacing.md }),
              ]}>
              <Image systemName="lock.fill" size={12} color={palette.onSurfaceVariant} />
              <Text
                modifiers={[
                  font({ size: 12, weight: 'medium' }),
                  foregroundStyle(palette.onSurfaceVariant),
                ]}>
                Patterns calculated locally on your device
              </Text>
            </HStack>
          </VStack>
        </ScrollView>
      </Host>
    </>
  );
}
