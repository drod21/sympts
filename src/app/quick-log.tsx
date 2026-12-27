import { Host } from '@expo/ui/swift-ui';
import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useColorScheme } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { EntryKind, QuickLogView } from '@modules/sympts-native';

function parseEntryKind(raw?: string): EntryKind {
  switch (raw) {
    case EntryKind.medication:
      return EntryKind.medication;
    case EntryKind.food:
      return EntryKind.food;
    case EntryKind.activity:
      return EntryKind.activity;
    case EntryKind.period:
      return EntryKind.period;
    case EntryKind.symptom:
    default:
      return EntryKind.symptom;
  }
}

export default function QuickLogSheetRoute() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const palette = useTheme();
  const queryClient = useQueryClient();
  const { kind, dateMs } = useLocalSearchParams<{ kind?: string; dateMs?: string }>();

  const initialKind = parseEntryKind(kind);
  const parsedDateMs = dateMs ? Number(dateMs) : undefined;
  const defaultDateMs =
    parsedDateMs !== undefined && Number.isFinite(parsedDateMs) ? parsedDateMs : undefined;

  return (
    <Host style={{ flex: 1 }} colorScheme={isDark ? 'dark' : 'light'} seedColor={palette.primary}>
      <QuickLogView
        initialKind={initialKind}
        defaultDateMs={defaultDateMs}
        onSaved={() => {
          void queryClient.invalidateQueries({ queryKey: ['entries'] });
        }}
        onDismiss={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/');
          }
        }}
      />
    </Host>
  );
}
