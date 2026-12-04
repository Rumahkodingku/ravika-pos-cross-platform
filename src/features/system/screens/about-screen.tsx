import Constants from 'expo-constants';
import { Text, View } from 'react-native';

import { useDatabase } from '@/providers/database-provider';
import { Card } from '@/ui/components/card';
import { Header } from '@/ui/components/header';
import { ScrollScreen } from '@/ui/components/scroll-screen';

export function AboutScreen() {
  const { stats } = useDatabase();
  const version = Constants.expoConfig?.version ?? '0.2.0';

  return (
    <ScrollScreen header={<Header title="Tentang" showBack />}>
      <Card className="gap-2">
        <Text className="text-h3 font-semibold text-foreground">RAVIKA POS</Text>
        <Text className="text-body-sm text-foreground-muted">
          Aplikasi kasir offline untuk UMKM Indonesia.
        </Text>
      </Card>
      <Card className="gap-2">
        <Row label="Versi aplikasi" value={version} />
        <Row label="Versi schema" value={String(stats.schemaVersion)} />
        <Row label="Kategori pengeluaran" value={String(stats.expenseCategories)} />
        <Row label="Mode data" value="Offline lokal" />
      </Card>
      <Text className="text-caption text-foreground-muted">
        Backup dan restore tersedia di M4. Data saat ini tidak dienkripsi.
      </Text>
      <View />
    </ScrollScreen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="min-h-8 flex-row items-center justify-between">
      <Text className="text-body-sm text-foreground-secondary">{label}</Text>
      <Text className="text-body-sm font-semibold tabular-nums text-foreground">{value}</Text>
    </View>
  );
}
