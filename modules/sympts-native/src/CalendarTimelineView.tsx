import { Text, VStack } from '@expo/ui/swift-ui';
import { font, foregroundStyle, frame, padding } from '@expo/ui/swift-ui/modifiers';
import { requireOptionalNative } from 'expo';
import type { Ref } from 'react';
import type { ViewProps } from 'react-native';

import type {
  CalendarDateChangeEvent,
  CalendarEntryChangeEvent,
  CalendarTimelineViewRef,
  NativePackage,
} from './native.types';

export interface CalendarTimelineProps extends Omit<ViewProps, 'children'> {
  /** Navigation bar title shown at the top of the Calendar screen. Defaults to `"Health Log"`. */
  navigationTitle?: string;
  /** Optional Unix timestamp in milliseconds to highlight initially. */
  initialDateMs?: number | null;
  /** Fires whenever the user selects a date on the calendar. */
  onSelectDate?: (event: CalendarDateChangeEvent) => void;
  /** Fires when an entry is added or deleted inside the native SwiftUI view. */
  onEntryChange?: (event: CalendarEntryChangeEvent) => void;
  /** Imperative ref exposing `jumpToToday()` and `openQuickLog()`. */
  ref?: Ref<CalendarTimelineViewRef>;
}

const NativeCalendarTimelineView =
  requireOptionalNative<NativePackage>('$local')?.CalendarTimelineView ?? null;

/**
 * Native SwiftUI + SwiftData `CalendarTimelineView` exposed via Expo Modules API 2.0 (`@ExpoView`).
 * Must be rendered inside an `@expo/ui/swift-ui` `<Host>`.
 */
export function CalendarTimelineView({
  onSelectDate,
  onEntryChange,
  ...restProps
}: CalendarTimelineProps) {
  if (!NativeCalendarTimelineView) {
    return (
      <VStack
        alignment="center"
        spacing={8}
        modifiers={[
          frame({ maxWidth: Infinity, maxHeight: Infinity }),
          padding({ horizontal: 24 }),
        ]}>
        <Text modifiers={[font({ size: 17, weight: 'semibold' })]}>
          Native Calendar Module Not Built
        </Text>
        <Text modifiers={[font({ size: 13 }), foregroundStyle('#526277')]}>
          Build a development client (`npx expo run:ios`) to load the `sympts-native` Swift module.
        </Text>
      </VStack>
    );
  }

  return (
    <NativeCalendarTimelineView
      {...restProps}
      onSelectDate={onSelectDate ? ({ nativeEvent }) => onSelectDate(nativeEvent) : undefined}
      onEntryChange={onEntryChange ? ({ nativeEvent }) => onEntryChange(nativeEvent) : undefined}
    />
  );
}
