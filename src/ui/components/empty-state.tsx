import { Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import type { LucideIcon } from 'lucide-react-native';

import { Button } from './button';

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon: Icon, title, body, actionLabel, onAction }: EmptyStateProps) {
  const muted = useCSSVariable('--color-foreground-muted') as string | undefined;

  return (
    <View className="flex-1 items-center justify-center gap-3 px-8 py-12">
      <Icon size={48} strokeWidth={2} color={muted} />
      <Text className="text-center text-h3 font-semibold text-foreground">{title}</Text>
      <Text className="text-center text-body-sm text-foreground-muted">{body}</Text>
      {actionLabel && onAction ? (
        <Button variant="secondary" size="sm" onPress={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}
