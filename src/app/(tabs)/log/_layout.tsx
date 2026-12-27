import { Stack } from 'expo-router';

export default function LogLayout() {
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
        <Stack.Screen.Title large>Log</Stack.Screen.Title>
      </Stack.Screen>
    </Stack>
  );
}
