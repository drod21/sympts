import { ThemedHost } from '@/components/themed-view';
import { Collapsible, Column } from '@expo/ui';
import { PropsWithChildren, useState } from 'react';

export function NativeCollapsible({ children, title }: PropsWithChildren & { title: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <ThemedHost>
			 <Column spacing={8} style={{ padding: 16 }}>
			 <Collapsible
          isOpen={isOpen}
          onOpenChange={open => setIsOpen(open)}
          label={title}>
          {children}
        </Collapsible>
			 </Column>

    </ThemedHost>
  );
}
