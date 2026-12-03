import type { AppError } from '@/core/domain/errors';
import { Screen } from '@/ui/components/screen';
import { Header } from '@/ui/components/header';
import { ErrorState } from '@/ui/components/error-state';

type FatalErrorScreenProps = {
  error: AppError | null;
  onRetry: () => void;
};

export function FatalErrorScreen({ error, onRetry }: FatalErrorScreenProps) {
  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
      <Header title="RAVIKA POS" />
      <ErrorState
        title="Database gagal dibuka"
        body={error?.userMessage ?? 'Terjadi kesalahan saat menyiapkan data.'}
        onRetry={onRetry}
      />
    </Screen>
  );
}
