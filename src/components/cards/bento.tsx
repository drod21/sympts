import {
  GlassEffectContainer,
  HStack,
  Image,
  Spacer,
  Text,
  VStack,
  ZStack,
} from '@expo/ui/swift-ui';
import {
  background,
  contentShape,
  font,
  foregroundStyle,
  frame,
  glassEffect,
  lineLimit,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';

import { FeedbackPressable } from '@/components/buttons/pressable';
import { type QuickLogCategory, getCategoryMeta } from '@/constants/health-theme';
import { Theme } from '@/constants/theme';
import type { HealthCategoryId } from '@/constants/types';
import { useTheme } from '@/hooks/use-theme';

const COMPACT_CARD_HEIGHT = 64;
const BENTO_GAP = Theme.spacing.md;
const FEATURED_CARD_HEIGHT = COMPACT_CARD_HEIGHT * 2 + BENTO_GAP;

export interface BentoFeaturedCardProps {
  category: QuickLogCategory;
  badgeText: string;
  onPress: () => void;
}

/**
 * Tall 2-row featured Liquid Glass Bento card (Symptom) using pure `@expo/ui/swift-ui`.
 */
export function BentoFeaturedCard({ category, badgeText, onPress }: BentoFeaturedCardProps) {
  const colors = useTheme();
  const radius = Theme.ui.radius.card;

  return (
    <FeedbackPressable
      onPress={onPress}
      accessibilityLabel={`Log ${category.fullLabel}`}
      modifiers={[frame({ maxWidth: Infinity })]}>
      <VStack
        alignment="leading"
        spacing={0}
        modifiers={[
          padding({ all: Theme.spacing['3xl'] }),
          frame({
            maxWidth: Infinity,
            minHeight: FEATURED_CARD_HEIGHT,
            maxHeight: FEATURED_CARD_HEIGHT,
            alignment: 'topLeading',
          }),
          glassEffect({
            glass: {
              variant: 'regular',
              interactive: true,
            },
            shape: 'roundedRectangle',
            cornerRadius: radius,
          }),
          contentShape(
            shapes.roundedRectangle({ cornerRadius: radius, roundedCornerStyle: 'continuous' })
          ),
        ]}>
        <HStack
          alignment="top"
          spacing={Theme.spacing.xs}
          modifiers={[frame({ maxWidth: Infinity })]}>
          <ZStack
            modifiers={[
              frame({ width: Theme.target.native.material, height: Theme.target.native.material }),
              background(colors[category.tintKey], shapes.circle()),
            ]}>
            <Image systemName={category.symbol} size={Theme.iconSize.lg} color={category.color} />
          </ZStack>
          <Spacer />
          <Text
            modifiers={[
              font({ size: 12, weight: 'medium' }),
              foregroundStyle(colors.primary),
              padding({ horizontal: Theme.spacing.md, vertical: 3 }),
              background(colors.mildTint, shapes.capsule()),
              lineLimit(1),
            ]}>
            {badgeText}
          </Text>
        </HStack>

        <Spacer />

        <VStack alignment="leading" spacing={Theme.spacing.xxs}>
          <Text
            modifiers={[
              font({ size: 17, weight: 'semibold' }),
              foregroundStyle(colors.onSurface),
              lineLimit(1),
            ]}>
            {category.shortLabel}
          </Text>
          <Text
            modifiers={[
              font({ size: 12, weight: 'regular' }),
              foregroundStyle(colors.onSurfaceVariant),
              lineLimit(1),
            ]}>
            {category.subtitle}
          </Text>
        </VStack>
      </VStack>
    </FeedbackPressable>
  );
}

export interface BentoCompactCardProps {
  category: QuickLogCategory;
  onPress: () => void;
}

/**
 * Compact horizontal Liquid Glass Bento card (Meds, Food, Activity, Period) using pure `@expo/ui/swift-ui`.
 */
export function BentoCompactCard({ category, onPress }: BentoCompactCardProps) {
  const colors = useTheme();
  const radius = Theme.ui.radius.card;

  return (
    <FeedbackPressable
      onPress={onPress}
      accessibilityLabel={`Log ${category.fullLabel}`}
      modifiers={[frame({ maxWidth: Infinity })]}>
      <HStack
        alignment="center"
        spacing={Theme.spacing.xl}
        modifiers={[
          padding({ all: Theme.spacing.xl }),
          frame({
            maxWidth: Infinity,
            minHeight: COMPACT_CARD_HEIGHT,
            maxHeight: COMPACT_CARD_HEIGHT,
            alignment: 'leading',
          }),
          glassEffect({
            glass: {
              variant: 'regular',
              interactive: true,
            },
            shape: 'roundedRectangle',
            cornerRadius: radius,
          }),
          contentShape(
            shapes.roundedRectangle({ cornerRadius: radius, roundedCornerStyle: 'continuous' })
          ),
        ]}>
        <ZStack
          modifiers={[
            frame({ width: Theme.target.native.md, height: Theme.target.native.md }),
            background(colors[category.tintKey], shapes.circle()),
          ]}>
          <Image systemName={category.symbol} size={18} color={category.color} />
        </ZStack>
        <VStack alignment="leading" spacing={Theme.spacing.xxs}>
          <Text
            modifiers={[
              font({ size: 15, weight: 'semibold' }),
              foregroundStyle(colors.onSurface),
              lineLimit(1),
            ]}>
            {category.shortLabel}
          </Text>
          <Text
            modifiers={[
              font({ size: 12, weight: 'regular' }),
              foregroundStyle(colors.onSurfaceVariant),
              lineLimit(1),
            ]}>
            {category.subtitle}
          </Text>
        </VStack>
      </HStack>
    </FeedbackPressable>
  );
}

export interface QuickLogBentoGridProps {
  symptomTodayCount: number;
  onSelectCategory: (category: HealthCategoryId) => void;
}

/**
 * 2-column Liquid Glass Quick Log Bento Grid wrapped in SwiftUI `GlassEffectContainer`:
 * - Left (2 rows tall): Symptom featured card
 * - Right (2 stacked rows): Meds & Food
 * - Bottom row (2 columns): Activity & Period
 */
export function QuickLogBentoGrid({ symptomTodayCount, onSelectCategory }: QuickLogBentoGridProps) {
  const symptomCategory = getCategoryMeta('symptoms');
  const medsCategory = getCategoryMeta('meds');
  const foodCategory = getCategoryMeta('food');
  const activityCategory = getCategoryMeta('activities');
  const periodCategory = getCategoryMeta('period');

  return (
    <GlassEffectContainer spacing={BENTO_GAP}>
      <VStack alignment="leading" spacing={BENTO_GAP} modifiers={[frame({ maxWidth: Infinity })]}>
        <HStack alignment="top" spacing={BENTO_GAP} modifiers={[frame({ maxWidth: Infinity })]}>
          <BentoFeaturedCard
            category={symptomCategory}
            badgeText={`${symptomTodayCount} today`}
            onPress={() => onSelectCategory('symptoms')}
          />

          <VStack
            alignment="leading"
            spacing={BENTO_GAP}
            modifiers={[frame({ maxWidth: Infinity })]}>
            <BentoCompactCard category={medsCategory} onPress={() => onSelectCategory('meds')} />
            <BentoCompactCard category={foodCategory} onPress={() => onSelectCategory('food')} />
          </VStack>
        </HStack>

        <HStack alignment="center" spacing={BENTO_GAP} modifiers={[frame({ maxWidth: Infinity })]}>
          <BentoCompactCard
            category={activityCategory}
            onPress={() => onSelectCategory('activities')}
          />
          <BentoCompactCard category={periodCategory} onPress={() => onSelectCategory('period')} />
        </HStack>
      </VStack>
    </GlassEffectContainer>
  );
}
