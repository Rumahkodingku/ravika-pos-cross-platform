import { Text, View } from 'react-native';
import { CheckCircle2, CircleAlert, Clock3 } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { formatIDRValue } from '@/core/domain/money';
import type { DashboardCloseStatus } from '../types';
import { Button } from '@/ui/components/button';
import { Card } from '@/ui/components/card';

type CloseStatusCardProps = {
  status: DashboardCloseStatus;
  actualCash: number | null;
  onPress: () => void;
};

const statusCopy: Record<DashboardCloseStatus, { title: string; body: string; cta: string }> = {
  none: {
    title: 'Belum tutup buku',
    body: 'Rekap kas hari ini belum disimpan.',
    cta: 'Tutup Buku',
  },
  closed: {
    title: 'Sudah ditutup',
    body: 'Snapshot kas hari ini sudah tersimpan.',
    cta: 'Lihat Rekap',
  },
  stale: {
    title: 'Perlu tutup ulang',
    body: 'Ada data berubah setelah tutup buku.',
    cta: 'Tutup Ulang',
  },
};

export function CloseStatusCard({ status, actualCash, onPress }: CloseStatusCardProps) {
  const [success, warning, muted] = useCSSVariable([
    '--color-success',
    '--color-warning',
    '--color-foreground-muted',
  ]) as (string | undefined)[];
  const copy = statusCopy[status];
  const Icon = status === 'closed' ? CheckCircle2 : status === 'stale' ? CircleAlert : Clock3;
  const color = status === 'closed' ? success : status === 'stale' ? warning : muted;

  return (
    <Card className="gap-3">
      <View className="flex-row items-start gap-3">
        <Icon size={24} strokeWidth={2} color={color} />
        <View className="flex-1 gap-1">
          <Text testID="dashboard.close.status" className="text-body font-semibold text-foreground">
            {copy.title}
          </Text>
          <Text className="text-body-sm text-foreground-muted">{copy.body}</Text>
          {actualCash !== null ? (
            <Text className="text-caption text-foreground-secondary">
              Kas fisik tercatat {formatIDRValue(actualCash)}
            </Text>
          ) : null}
        </View>
      </View>
      <Button
        variant={status === 'closed' ? 'secondary' : 'primary'}
        size="sm"
        testID="dashboard.close.cta"
        onPress={onPress}
      >
        {copy.cta}
      </Button>
    </Card>
  );
}
