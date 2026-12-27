import React, { useEffect } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { EASE_OUT, SPRING_PRESS, triggerImpactHaptic } from "./onboarding-motion";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PrimaryPillButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  accessibilityHint,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  accessibilityHint?: string;
}) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
    opacity: disabled ? 0.35 : 1,
  }));

  const handlePressIn = () => {
    if (disabled || loading) return;
    if (!reducedMotion) {
      scale.set(withSpring(0.97, SPRING_PRESS));
    }
  };

  const handlePressOut = () => {
    if (!reducedMotion) {
      scale.set(withSpring(1, SPRING_PRESS));
    }
  };

  const handlePress = () => {
    if (disabled || loading) return;
    triggerImpactHaptic("light");
    onPress();
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      pressRetentionOffset={{ top: 16, bottom: 16, left: 16, right: 16 }}
      style={[styles.primaryButton, { backgroundColor: theme.text }, animatedStyle]}
    >
      {loading ? (
        <ActivityIndicator color={theme.background} />
      ) : (
        <Text
          style={[styles.primaryButtonLabel, { color: theme.background, fontFamily: Fonts.sans }]}
        >
          {label}
        </Text>
      )}
    </AnimatedPressable>
  );
}

export function SecondaryTextButton({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={12}
      style={styles.secondaryButton}
    >
      <Text
        style={[
          styles.secondaryButtonLabel,
          { color: theme.textSecondary, fontFamily: Fonts.sans },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function OnboardingTopBar({
  step,
  totalSteps,
  onBack,
  showProgress = true,
  centerSlot,
}: {
  step: number;
  totalSteps: number;
  onBack?: () => void;
  showProgress?: boolean;
  centerSlot?: React.ReactNode;
}) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const progressValue = useSharedValue(step / totalSteps);

  useEffect(() => {
    const target = Math.max(0, Math.min(1, step / totalSteps));
    if (reducedMotion) {
      progressValue.set(target);
    } else {
      progressValue.set(
        withTiming(target, { duration: 280, easing: EASE_OUT, reduceMotion: ReduceMotion.System }),
      );
    }
  }, [progressValue, reducedMotion, step, totalSteps]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${Math.round(progressValue.get() * 100)}%`,
  }));

  return (
    <View style={styles.topBar}>
      <View style={styles.topBarSide}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={12}
            style={styles.backButton}
          >
            <Text style={[styles.backGlyph, { color: theme.text }]}>←</Text>
          </Pressable>
        ) : (
          <View style={styles.backButton} />
        )}
      </View>

      <View style={styles.topBarCenter}>
        {centerSlot ? (
          centerSlot
        ) : showProgress ? (
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: totalSteps, now: step }}
            style={[styles.progressTrack, { backgroundColor: theme.backgroundSelected }]}
          >
            <Animated.View
              style={[styles.progressFill, { backgroundColor: theme.text }, fillStyle]}
            />
          </View>
        ) : null}
      </View>

      <View style={[styles.topBarSide, { alignItems: "flex-end" }]}>
        {showProgress && !centerSlot ? (
          <Text
            style={[styles.stepCounter, { color: theme.textSecondary, fontFamily: Fonts.sans }]}
          >
            {step}/{totalSteps}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/**
 * Staggered content block that respects reduced motion:
 * - Standard: subtle 12px upward settle + opacity fade
 * - Reduced motion: pure opacity fade with zero spatial travel
 */
export function StaggeredBlock({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reducedMotion = useReducedMotion();
  const entering = reducedMotion
    ? FadeIn.duration(160).reduceMotion(ReduceMotion.System)
    : FadeInDown.delay(delay).duration(280).easing(EASE_OUT).reduceMotion(ReduceMotion.System);

  return (
    <Animated.View entering={entering} style={style}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  primaryButton: {
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.four,
    width: "100%",
  },
  primaryButtonLabel: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: -0.2,
  },
  secondaryButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.three,
  },
  secondaryButtonLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 48,
    paddingHorizontal: Spacing.three,
  },
  topBarSide: {
    width: 48,
    justifyContent: "center",
  },
  topBarCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.three,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  backGlyph: {
    fontSize: 22,
    fontWeight: "500",
  },
  progressTrack: {
    width: "100%",
    maxWidth: 160,
    height: 3,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 2,
  },
  stepCounter: {
    fontSize: 13,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
});
