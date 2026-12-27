import OnboardingFlowView from '@modules/onboarding-flow/src/OnboardingFlowView';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { OnboardingProvider, useOnboarding } from '@/components/onboarding/onboarding-store';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();
router.setTransitionMode('always');

export const unstable_settings = {
  anchor: '(tabs)',
};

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

  return (
    <Stack activityEnabled>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="quick-log"
        options={{
          presentation: 'formSheet',
          headerShown: false,
          sheetGrabberVisible: true,
          sheetAllowedDetents: [0.62, 1.0],
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      <Stack.Screen
        name="export"
        options={{
          presentation: 'formSheet',
          headerShown: false,
          sheetGrabberVisible: true,
          sheetAllowedDetents: [0.42],
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <QueryClientProvider client={queryClient}>
        <OnboardingProvider>
          <AnimatedSplashOverlay />
          <RootContent />
        </OnboardingProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
