import { Button } from '@expo/ui/swift-ui';
import {
  accessibilityLabel as swiftAccessibilityLabel,
  buttonStyle,
  type ViewModifier,
} from '@expo/ui/swift-ui/modifiers';
import type { ReactElement } from 'react';

export interface FeedbackPressableProps {
  children: ReactElement | ReactElement[];
  onPress?: () => void;
  accessibilityLabel?: string;
  modifiers?: ViewModifier[];
}

/**
 * Pure SwiftUI pressable wrapper using `@expo/ui/swift-ui` Button with plain style.
 */
export function FeedbackPressable({
  children,
  onPress,
  accessibilityLabel,
  modifiers = [],
}: FeedbackPressableProps) {
  return (
    <Button
      onPress={onPress}
      modifiers={[
        buttonStyle('plain'),
        ...(accessibilityLabel ? [swiftAccessibilityLabel(accessibilityLabel)] : []),
        ...modifiers,
      ]}>
      {children}
    </Button>
  );
}
