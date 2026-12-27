import { Stack } from 'expo-router';

export default function InsightsLayout() {
  return (
    <Stack
      screenOptions={{
        headerTransparent: true,
        headerShadowVisible: false,
        headerLargeTitleShadowVisible: false,
        headerLargeStyle: { backgroundColor: 'transparent' },
        headerBlurEffect: 'none',
        headerBackButtonDisplayMode: 'minimal',
      }}>
      <Stack.Screen name="index" options={{ headerLargeTitleEnabled: true }}>
        <Stack.Screen.Title large>Insights</Stack.Screen.Title>
      </Stack.Screen>
    </Stack>
  );
}
