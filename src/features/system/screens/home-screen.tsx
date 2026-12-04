import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useBusinessProfile, useBootstrap, useDismissChecklist } from '../hooks/use-settings';
import { ChecklistCard } from '../components/checklist-card';
import { Header } from '@/ui/components/header';
import { Screen } from '@/ui/components/screen';
import { Card } from '@/ui/components/card';
import { BrandLockup } from '@/ui/components/brand-lockup';

export function HomeScreen() {
  const router = useRouter();
  const profile = useBusinessProfile();
  const bootstrap = useBootstrap();
  const dismissChecklist = useDismissChecklist();
  const showChecklist = bootstrap.data ? !bootstrap.data.checklistDismissed : false;

  return (
    <Screen edges={['left', 'right']}>
      <Header title={profile.data?.name ?? 'Beranda'} leading={<BrandLockup height={20} />} />
      <ScrollView contentContainerClassName="gap-4 p-4 pb-8">
        <Card className="gap-1">
          <Text className="text-h3 font-semibold text-foreground">
            Selamat datang{profile.data?.name ? ` di ${profile.data.name}` : ''}
          </Text>
          <Text className="text-body-sm text-foreground-muted">
            Kelola produk dan stok dari tab Produk, lalu mulai berjualan dari tab Kasir. Data
            tersimpan di perangkat ini.
          </Text>
        </Card>

        {showChecklist ? (
          <ChecklistCard
            onAddProduct={() => router.push('/produk/baru')}
            onSetMinStock={() => router.push('/produk')}
            onFirstTransaction={() => router.push('/kasir')}
            onDismiss={() => dismissChecklist.mutate()}
          />
        ) : null}

        <View className="flex-row gap-3">
          <Card className="flex-1 gap-1">
            <Text className="text-caption text-foreground-muted">Kasir</Text>
            <Text className="text-body-sm text-foreground">Siap berjualan</Text>
          </Card>
          <Card className="flex-1 gap-1">
            <Text className="text-caption text-foreground-muted">Berikutnya</Text>
            <Text className="text-body-sm text-foreground">Laporan di M3</Text>
          </Card>
        </View>
      </ScrollView>
    </Screen>
  );
}
