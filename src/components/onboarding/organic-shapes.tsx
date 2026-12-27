import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";

import type { QuadrantId } from "@/constants/onboarding-data";
import { EASE_IN_OUT, EASE_OUT } from "./onboarding-motion";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

/**
 * Stylized organic vessel silhouette per quadrant, inspired by the
 * emotion-to-vessel morph in OpenUI reference 1810958425.
 */
export function EmotionVesselSvg({
  quadrant,
  color,
  size = 148,
}: {
  quadrant: QuadrantId;
  color: string;
  size?: number;
}) {
  const gradId = `vessel-grad-${quadrant}`;
  const pathByQuadrant: Record<QuadrantId, string> = {
    // Tapered luminous chalice (High Energy · Pleasant)
    "high-pleasant":
      "M 18 14 C 18 10 22 8 28 8 L 92 8 C 98 8 102 10 102 14 C 102 64 90 92 78 108 C 75 112 71 114 66 114 L 54 114 C 49 114 45 112 42 108 C 30 92 18 64 18 14 Z",
    // Bold faceted prism-vessel (High Energy · Unpleasant)
    "high-unpleasant": "M 22 24 L 60 8 L 98 24 L 106 68 L 80 112 L 40 112 L 14 68 Z",
    // Soft teardrop-arch vessel (Low Energy · Unpleasant)
    "low-unpleasant":
      "M 60 10 C 86 10 104 34 104 62 C 104 92 84 112 60 112 C 36 112 16 92 16 62 C 16 34 34 10 60 10 Z",
    // Gentle rounded amphora / clover-cup (Low Energy · Pleasant)
    "low-pleasant":
      "M 34 12 C 48 12 54 22 60 22 C 66 22 72 12 86 12 C 100 12 106 28 106 54 C 106 88 86 112 60 112 C 34 112 14 88 14 54 C 14 28 20 12 34 12 Z",
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity="1" />
          <Stop offset="1" stopColor={color} stopOpacity="0.78" />
        </LinearGradient>
      </Defs>
      <Path d={pathByQuadrant[quadrant]} fill={`url(#${gradId})`} />
    </Svg>
  );
}

/**
 * Compact multi-color emblem for the Terms & Privacy and intro screens.
 */
export function BrandEmblemSvg({ size = 44 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path
        d="M 14 20 C 14 11 24 8 32 16 C 40 8 50 11 50 20 C 50 36 32 52 32 52 C 32 52 14 36 14 20 Z"
        fill="#4CD994"
      />
      <Path
        d="M 22 22 C 22 15 30 13 36 19 C 42 13 50 16 50 24 C 50 37 35 50 32 52 C 29 50 22 36 22 22 Z"
        fill="#F7C948"
        opacity={0.92}
      />
      <Path
        d="M 32 24 C 37 18 46 20 48 27 C 49 36 38 47 32 52 C 28 48 26 32 32 24 Z"
        fill="#F0444C"
        opacity={0.85}
      />
    </Svg>
  );
}

/**
 * Four original playful floating shapes for the Welcome screen.
 * Idle breathing motion is automatically disabled when reduced motion is active.
 */
export function WelcomeMascots({ strokeColor }: { strokeColor: string }) {
  const reducedMotion = useReducedMotion();
  const driftA = useSharedValue(0);
  const driftB = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      driftA.set(0);
      driftB.set(0);
      return;
    }
    driftA.set(
      withRepeat(
        withSequence(
          withTiming(-6, {
            duration: 2200,
            easing: EASE_IN_OUT,
            reduceMotion: ReduceMotion.System,
          }),
          withTiming(6, { duration: 2200, easing: EASE_IN_OUT, reduceMotion: ReduceMotion.System }),
        ),
        -1,
        true,
      ),
    );
    driftB.set(
      withDelay(
        450,
        withRepeat(
          withSequence(
            withTiming(6, {
              duration: 2400,
              easing: EASE_IN_OUT,
              reduceMotion: ReduceMotion.System,
            }),
            withTiming(-6, {
              duration: 2400,
              easing: EASE_IN_OUT,
              reduceMotion: ReduceMotion.System,
            }),
          ),
          -1,
          true,
        ),
      ),
    );
  }, [driftA, driftB, reducedMotion]);

  const styleA = useAnimatedStyle(() => ({
    transform: [{ translateY: driftA.get() }],
  }));

  const styleB = useAnimatedStyle(() => ({
    transform: [{ translateY: driftB.get() }],
  }));

  return (
    <View style={{ width: 264, height: 248, alignSelf: "center" }}>
      {/* Top-left coral prism */}
      <Animated.View style={[{ position: "absolute", left: 10, top: 22 }, styleA]}>
        <Svg width={92} height={92} viewBox="0 0 92 92">
          <Path d="M 16 20 L 76 12 L 80 64 L 24 72 Z" fill="#F0444C" />
          <Path
            d="M 38 70 L 34 86 M 60 66 L 64 84"
            stroke={strokeColor}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <Path
            d="M 34 38 Q 42 44 50 38"
            stroke="#111214"
            strokeWidth={2.2}
            fill="none"
            strokeLinecap="round"
          />
        </Svg>
      </Animated.View>

      {/* Top-right golden vessel */}
      <Animated.View style={[{ position: "absolute", right: 8, top: 4 }, styleB]}>
        <Svg width={94} height={94} viewBox="0 0 94 94">
          <Path
            d="M 22 14 C 22 10 28 8 47 8 C 66 8 74 16 74 36 C 74 58 60 72 44 72 C 26 72 18 54 22 14 Z"
            fill="#F7C948"
          />
          <Path
            d="M 38 72 L 38 88 M 54 70 L 56 86"
            stroke={strokeColor}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <Circle cx={40} cy={36} r={2.4} fill="#111214" />
          <Circle cx={54} cy={36} r={2.4} fill="#111214" />
        </Svg>
      </Animated.View>

      {/* Bottom-left periwinkle cloud-drop */}
      <Animated.View style={[{ position: "absolute", left: 22, bottom: 6 }, styleB]}>
        <Svg width={92} height={92} viewBox="0 0 92 92">
          <Path
            d="M 18 32 C 18 16 32 10 48 14 C 64 10 76 22 76 42 C 76 62 62 72 46 72 C 28 72 18 56 18 32 Z"
            fill="#5A9CF8"
          />
          <Path
            d="M 38 72 L 36 88 M 54 72 L 56 88"
            stroke={strokeColor}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <Path
            d="M 38 42 Q 46 37 54 42"
            stroke="#111214"
            strokeWidth={2.2}
            fill="none"
            strokeLinecap="round"
          />
        </Svg>
      </Animated.View>

      {/* Bottom-right mint clover */}
      <Animated.View style={[{ position: "absolute", right: 16, bottom: 26 }, styleA]}>
        <Svg width={96} height={96} viewBox="0 0 96 96">
          <Path
            d="M 30 16 C 42 16 46 24 48 24 C 50 24 54 16 66 16 C 78 16 82 30 82 46 C 82 64 66 76 48 76 C 30 76 14 64 14 46 C 14 30 18 16 30 16 Z"
            fill="#4CD994"
          />
          <Path
            d="M 40 76 L 40 90 M 56 76 L 56 90"
            stroke={strokeColor}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <Path
            d="M 38 44 Q 48 52 58 44"
            stroke="#111214"
            strokeWidth={2.2}
            fill="none"
            strokeLinecap="round"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

/**
 * Expanding mint emblem with an animated hand-drawn cradling line reveal.
 */
export function PrivacyPromiseSvg({ strokeColor }: { strokeColor: string }) {
  const reducedMotion = useReducedMotion();
  const dashOffset = useSharedValue(reducedMotion ? 0 : 220);

  useEffect(() => {
    if (reducedMotion) {
      dashOffset.set(0);
      return;
    }
    dashOffset.set(220);
    dashOffset.set(
      withDelay(
        180,
        withTiming(0, { duration: 700, easing: EASE_OUT, reduceMotion: ReduceMotion.System }),
      ),
    );
  }, [dashOffset, reducedMotion]);

  const animatedLineProps = useAnimatedProps(() => ({
    strokeDashoffset: dashOffset.get(),
  }));

  return (
    <Svg width={220} height={190} viewBox="0 0 220 190">
      <Defs>
        <LinearGradient id="mint-emblem" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#65E6A6" />
          <Stop offset="1" stopColor="#2FC27B" />
        </LinearGradient>
      </Defs>
      <Path
        d="M 76 28 C 94 28 102 42 110 42 C 118 42 126 28 144 28 C 164 28 172 48 172 78 C 172 112 146 138 110 138 C 74 138 48 112 48 78 C 48 48 56 28 76 28 Z"
        fill="url(#mint-emblem)"
      />
      <AnimatedPath
        d="M 24 146 C 58 140 84 156 122 156 C 150 156 176 142 192 122"
        stroke={strokeColor}
        strokeWidth={2.6}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={220}
        animatedProps={animatedLineProps}
      />
    </Svg>
  );
}

/**
 * Two friendly organic shapes stepping upward together on the Setup Intro screen.
 */
export function SetupDuoSvg({ strokeColor }: { strokeColor: string }) {
  return (
    <Svg width={240} height={190} viewBox="0 0 240 190">
      {/* Minimal step line */}
      <Path
        d="M 38 168 L 88 168 L 88 144 L 144 144 L 144 120 L 204 120"
        stroke={strokeColor}
        strokeOpacity={0.35}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Left blue character */}
      <G>
        <Path
          d="M 48 74 C 48 64 56 60 66 64 L 106 72 C 112 74 114 82 110 92 L 100 124 C 96 134 86 138 74 136 C 56 132 48 112 48 74 Z"
          fill="#5A9CF8"
        />
        <Path
          d="M 68 136 L 64 164 M 88 134 L 92 144"
          stroke={strokeColor}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </G>
      {/* Right mint character */}
      <G>
        <Path
          d="M 136 52 C 148 52 154 62 162 62 C 170 62 176 52 188 52 C 200 52 204 68 202 88 C 200 108 184 116 162 116 C 140 116 126 106 126 84 C 126 64 128 52 136 52 Z"
          fill="#4CD994"
        />
        <Path
          d="M 154 116 L 152 140 M 176 116 L 180 120"
          stroke={strokeColor}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </G>
      {/* Connecting hand line */}
      <Path
        d="M 108 94 Q 120 88 128 92"
        stroke={strokeColor}
        strokeWidth={2.2}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

/**
 * Small original icon for goal selection rows.
 */
export function GoalGlyphSvg({
  shape,
  color,
}: {
  shape: "leaf" | "twin" | "shield" | "orbit";
  color: string;
}) {
  return (
    <Svg width={32} height={32} viewBox="0 0 32 32">
      {shape === "leaf" && (
        <Path d="M 8 18 C 8 9 16 5 24 7 C 25 16 20 25 12 25 C 9 25 8 22 8 18 Z" fill={color} />
      )}
      {shape === "orbit" && (
        <>
          <Circle cx={16} cy={16} r={9} fill={color} />
          <Circle cx={23} cy={9} r={3.5} fill="#4CD994" />
        </>
      )}
      {shape === "shield" && (
        <Path d="M 8 7 L 24 7 L 24 18 C 24 23 16 27 16 27 C 16 27 8 23 8 18 Z" fill={color} />
      )}
      {shape === "twin" && (
        <>
          <Circle cx={12} cy={17} r={7} fill={color} />
          <Circle cx={21} cy={14} r={6} fill="#4CD994" opacity={0.9} />
        </>
      )}
    </Svg>
  );
}

/**
 * Animated SVG circular progress ring used on the check-in completion screen
 * and the widget preview card.
 */
export function CircularProgressRing({
  size = 216,
  strokeWidth = 22,
  progress = 0.62,
  color,
  trackColor,
  animateOnMount = true,
}: {
  size?: number;
  strokeWidth?: number;
  progress?: number;
  color: string;
  trackColor: string;
  animateOnMount?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const animatedProgress = useSharedValue(animateOnMount && !reducedMotion ? 0 : progress);

  useEffect(() => {
    if (!animateOnMount || reducedMotion) {
      animatedProgress.set(progress);
      return;
    }
    animatedProgress.set(0);
    animatedProgress.set(
      withDelay(
        120,
        withTiming(progress, {
          duration: 760,
          easing: EASE_OUT,
          reduceMotion: ReduceMotion.System,
        }),
      ),
    );
  }, [animateOnMount, animatedProgress, progress, reducedMotion]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - animatedProgress.get()),
  }));

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={trackColor}
        strokeWidth={strokeWidth}
        fill="none"
      />
      <AnimatedCircle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={circumference}
        animatedProps={animatedProps}
        originX={size / 2}
        originY={size / 2}
        rotation={-90}
      />
    </Svg>
  );
}

/**
 * Minimal geometric glyph for the Value Highlights step (3/8).
 */
export function HighlightGlyphSvg({ index }: { index: 0 | 1 | 2 }) {
  if (index === 0) {
    return (
      <Svg width={34} height={34} viewBox="0 0 34 34">
        <Rect x={15} y={4} width={4} height={26} rx={2} fill="#F0444C" />
        <Rect x={4} y={15} width={26} height={4} rx={2} fill="#5A9CF8" />
        <Circle cx={17} cy={17} r={3} fill="#F7C948" />
      </Svg>
    );
  }
  if (index === 1) {
    return (
      <Svg width={34} height={34} viewBox="0 0 34 34">
        <Path
          d="M 6 26 L 17 8 L 28 26"
          stroke="#4CD994"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <Path d="M 11 19 L 23 19" stroke="#F7C948" strokeWidth={4} strokeLinecap="round" />
      </Svg>
    );
  }
  return (
    <Svg width={34} height={34} viewBox="0 0 34 34">
      <Rect x={4} y={18} width={5} height={12} rx={2.5} fill="#5A9CF8" />
      <Rect x={12} y={12} width={5} height={18} rx={2.5} fill="#4CD994" />
      <Rect x={20} y={6} width={5} height={24} rx={2.5} fill="#F7C948" />
      <Rect x={28} y={14} width={5} height={16} rx={2.5} fill="#F0444C" />
    </Svg>
  );
}
