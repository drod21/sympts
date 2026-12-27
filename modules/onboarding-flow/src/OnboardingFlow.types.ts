import type { StyleProp, ViewStyle } from "react-native";

import type { OnboardingCheckInResult } from "@/constants/onboarding-data";

export type OnboardingFlowCompleteEvent = {
  nativeEvent: OnboardingCheckInResult;
};

export type OnboardingFlowViewProps = {
  style?: StyleProp<ViewStyle>;
  onComplete?: (event: OnboardingFlowCompleteEvent) => void;
  onSkip?: () => void;
};
