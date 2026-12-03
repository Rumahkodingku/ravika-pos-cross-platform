import { Card } from '@/ui/components/card';
import { Screen } from '@/ui/components/screen';
import { Header } from '@/ui/components/header';
import { BrandLockup } from '@/ui/components/brand-lockup';
import { Text } from 'react-native';

export function HomePlaceholder() {
  return (
    <Screen edges={['left', 'right']}>
      <Header title="Beranda" leading={<BrandLockup height={20} />} />
      <Card className="m-4 gap-2">
        <Text className="text-h3 font-semibold text-foreground">Fondasi M0 siap</Text>
        <Text className="text-body-sm text-foreground-muted">
          Database, tema light/dark, dan komponen dasar sudah aktif. Modul bisnis menyusul di M1–M3.
        </Text>
      </Card>
    </Screen>
  );
}
