import { Text, VStack } from '@expo/ui/swift-ui';
import { font, foregroundStyle, frame, padding } from '@expo/ui/swift-ui/modifiers';
import { requireOptionalNative } from 'expo';
import type { ViewProps } from 'react-native';

import type {
  EntryKind,
  NativePackage,
  QuickLogDismissEvent,
  QuickLogSavedEvent,
} from './native.types';

export interface QuickLogProps extends Omit<ViewProps, 'children'> {
  /** Initial category pre-selected when opening Quick Log. Defaults to `'symptom'`. */
  initialKind?: EntryKind;
  /** Optional Unix timestamp in milliseconds for the entry date. */
  defaultDateMs?: number | null;
  /** Fires after a new LogEntry is saved to SwiftData. */
  onSaved?: (event: QuickLogSavedEvent) => void;
  /** Fires when the user cancels or finishes saving. */
  onDismiss?: (event: QuickLogDismissEvent) => void;
}

const NativeQuickLogView = requireOptionalNative<NativePackage>('$local')?.QuickLogView ?? null;

/**
 * Native SwiftUI + SwiftData `QuickLogSheet` exposed via Expo Modules API 2.0 (`@ExpoView`).
 * Must be rendered inside an `@expo/ui/swift-ui` `<Host>`.
 */
export function QuickLogView({ onSaved, onDismiss, ...restProps }: QuickLogProps) {
  if (!NativeQuickLogView) {
    return (
      <VStack
        alignment="center"
        spacing={8}
        modifiers={[
          frame({ maxWidth: Infinity, maxHeight: Infinity }),
          padding({ horizontal: 24 }),
        ]}>
        <Text modifiers={[font({ size: 17, weight: 'semibold' })]}>
          Native Quick Log Module Not Built
        </Text>
        <Text modifiers={[font({ size: 13 }), foregroundStyle('#526277')]}>
          Build a development client (`npx expo run:ios`) to load the `sympts-native` Swift module.
        </Text>
      </VStack>
    );
  }

  return (
    <NativeQuickLogView
      {...restProps}
      onSaved={onSaved ? ({ nativeEvent }) => onSaved(nativeEvent) : undefined}
      onDismiss={onDismiss ? ({ nativeEvent }) => onDismiss(nativeEvent) : undefined}
    />
  );
}
