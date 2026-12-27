import { requireNativeView } from "expo";
import { StyleSheet } from "react-native";

import type { OnboardingFlowViewProps } from "./OnboardingFlow.types";

const NativeOnboardingFlowView = requireNativeView<OnboardingFlowViewProps>("OnboardingFlow");

export default function OnboardingFlowView(props: OnboardingFlowViewProps) {
  return <NativeOnboardingFlowView {...props} style={[styles.fill, props.style]} />;
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
