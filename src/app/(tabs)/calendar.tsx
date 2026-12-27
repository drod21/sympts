import { Host } from '@expo/ui/swift-ui';
import { useQueryClient } from '@tanstack/react-query';
import { useColorScheme } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { CalendarTimelineView } from '@modules/sympts-native';

export default function CalendarScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const colors = useTheme();
  const queryClient = useQueryClient();

  return (
    <Host style={{ flex: 1 }} colorScheme={isDark ? 'dark' : 'light'} seedColor={colors.primary}>
      <CalendarTimelineView
        navigationTitle="Health Log"
        onEntryChange={() => {
          void queryClient.invalidateQueries({ queryKey: ['entries'] });
        }}
      />
    </Host>
  );
}
