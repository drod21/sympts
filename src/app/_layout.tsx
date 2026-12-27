import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import AppTabs from "@/components/app-tabs";
import { OnboardingProvider, useOnboarding } from "@/components/onboarding/onboarding-store";

import OnboardingFlowView from "../../modules/onboarding-flow/src/OnboardingFlowView";

SplashScreen.preventAutoHideAsync();

function RootContent() {
  const { hasCompletedOnboarding, completeOnboarding } = useOnboarding();

  if (!hasCompletedOnboarding) {
    return (
      <OnboardingFlowView
        onComplete={(event) => completeOnboarding(event.nativeEvent)}
        onSkip={() => completeOnboarding(null)}
      />
    );
  }

  return <AppTabs />;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <OnboardingProvider>
          <AnimatedSplashOverlay />
          <RootContent />
        </OnboardingProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
