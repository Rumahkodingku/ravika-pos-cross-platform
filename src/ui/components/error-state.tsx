import { Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { TriangleAlert } from 'lucide-react-native';

import { Button } from './button';

type ErrorStateProps = {
  title?: string;
  body?: string;
  retryLabel?: string;
  onRetry?: () => void;
};

export function ErrorState({
  title = 'Gagal memuat data',
  body = 'Terjadi kesalahan. Coba lagi.',
  retryLabel = 'Coba Lagi',
  onRetry,
}: ErrorStateProps) {
  const danger = useCSSVariable('--color-danger') as string | undefined;

  return (
    <View className="flex-1 items-center justify-center gap-3 px-8 py-12">
      <TriangleAlert size={48} strokeWidth={2} color={danger} />
      <Text className="text-center text-h3 font-semibold text-foreground">{title}</Text>
      <Text className="text-center text-body-sm text-foreground-muted">{body}</Text>
      {onRetry ? (
        <Button variant="primary" size="sm" onPress={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </View>
  );
}
