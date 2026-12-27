import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { Easing, ReduceMotion } from "react-native-reanimated";

/**
 * Shared motion tokens adapted from OpenUI reference 1810958425 ("How We Feel Onboarding")
 * and constrained by Expo animation best practices:
 * - Strong ease-out for entrances and UI state changes
 * - Smooth ease-in-out for morphing / repositioning
 * - Duration + dampingRatio springs for gesture release & elastic settles
 * - System reduced-motion respect everywhere
 */
export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
export const EASE_SHEET = Easing.bezier(0.32, 0.72, 0, 1);

export const SPRING_SETTLE = {
  duration: 380,
  dampingRatio: 1,
  reduceMotion: ReduceMotion.System,
} as const;

export const SPRING_ELASTIC = {
  duration: 420,
  dampingRatio: 0.82,
  reduceMotion: ReduceMotion.System,
} as const;

export const SPRING_PRESS = {
  duration: 140,
  dampingRatio: 1,
  reduceMotion: ReduceMotion.System,
} as const;

export function triggerSelectionHaptic() {
  if (Platform.OS === "ios" || Platform.OS === "android") {
    Haptics.selectionAsync().catch(() => {});
  }
}

export function triggerImpactHaptic(style: "light" | "medium" = "light") {
  if (Platform.OS === "ios" || Platform.OS === "android") {
    Haptics.impactAsync(
      style === "medium" ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light,
    ).catch(() => {});
  }
}

export function triggerSuccessHaptic() {
  if (Platform.OS === "ios" || Platform.OS === "android") {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }
}
