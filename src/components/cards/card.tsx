import { VStack } from '@expo/ui/swift-ui';
import {
  background,
  contentShape,
  frame,
  shapes,
  strokeBorder,
  accessibilityLabel as swiftAccessibilityLabel,
  padding as swiftPadding,
  type ViewModifier,
} from '@expo/ui/swift-ui/modifiers';
import type { ReactNode } from 'react';

import { FeedbackPressable } from '@/components/buttons/pressable';
import { Theme, type ThemeColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type CardTone = 'default' | 'muted' | 'accent';
export type CardPadding = 'default' | 'compact' | 'none';

export interface CardProps {
  children: ReactNode;
  tone?: CardTone;
  padding?: CardPadding;
  spacing?: number;
  alignment?: 'leading' | 'center' | 'trailing';
  onPress?: () => void;
  accessibilityLabel?: string;
  modifiers?: ViewModifier[];
}

const CARD_PADDING: Record<CardPadding, number> = {
  default: Theme.spacing['3xl'],
  compact: Theme.spacing.xl,
  none: 0,
};

function resolveToneColors(colors: ThemeColors, tone: CardTone) {
  if (tone === 'muted') {
    return { backgroundColor: colors.muted, borderColor: colors.borderSubtle };
  }
  if (tone === 'accent') {
    return { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder };
  }
  return { backgroundColor: colors.card, borderColor: colors.border };
}

/**
 * Native SwiftUI elevated card surface built exclusively with `@expo/ui/swift-ui`.
 */
export function Card({
  children,
  tone = 'default',
  padding = 'default',
  spacing = Theme.spacing.xl,
  alignment = 'leading',
  onPress,
  accessibilityLabel,
  modifiers = [],
}: CardProps) {
  const colors = useTheme();
  const palette = resolveToneColors(colors, tone);
  const padAmount = CARD_PADDING[padding];
  const radius = Theme.ui.radius.card;

  const content = (
    <VStack
      alignment={alignment}
      spacing={spacing}
      modifiers={[
        frame({ maxWidth: Infinity, alignment }),
        ...(padAmount > 0 ? [swiftPadding({ all: padAmount })] : []),
        background(
          palette.backgroundColor,
          shapes.roundedRectangle({ cornerRadius: radius, roundedCornerStyle: 'continuous' })
        ),
        strokeBorder({
          content: palette.borderColor,
          style: { lineWidth: Theme.borderWidth.thin },
          shape: 'roundedRectangle',
          cornerRadius: radius,
        }),
        contentShape(
          shapes.roundedRectangle({ cornerRadius: radius, roundedCornerStyle: 'continuous' })
        ),
        ...(!onPress && accessibilityLabel ? [swiftAccessibilityLabel(accessibilityLabel)] : []),
        ...modifiers,
      ]}>
      {children}
    </VStack>
  );

  if (onPress) {
    return (
      <FeedbackPressable
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        modifiers={[frame({ maxWidth: Infinity })]}>
        {content}
      </FeedbackPressable>
    );
  }

  return content;
}
