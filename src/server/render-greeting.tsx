'use server';

import 'server-only';

import { Text, View } from 'react-native';

export async function renderServerGreeting({ name }: { name: string }) {
  const renderedAt = new Date().toISOString();

  return (
    <View
      style={{
        gap: 6,
        padding: 12,
        borderRadius: 12,
        backgroundColor: 'rgba(32, 138, 239, 0.12)',
      }}>
      <Text style={{ fontWeight: '600', fontSize: 15, color: '#208AEF' }}>
        Hello from a React Server Component, {name}!
      </Text>
      <Text style={{ fontSize: 12, color: '#60646C' }}>
        Streamed from the server at {renderedAt} (platform: {process.env.EXPO_OS ?? 'unknown'})
      </Text>
    </View>
  );
}
