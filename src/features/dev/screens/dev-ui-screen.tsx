import type { ReactNode } from 'react';
import { useEffect } from 'react';
import Constants from 'expo-constants';
import { Appearance, ScrollView, Text, useColorScheme, View } from 'react-native';
import { Redirect } from 'expo-router';
import {
  Check,
  CircleAlert,
  Inbox,
  Plus,
  Search,
  TriangleAlert,
} from 'lucide-react-native';

import { useDatabase } from '@/providers/database-provider';
import { cn } from '@/core/utils/cn';
import { Badge } from '@/ui/components/badge';
import { BrandLockup } from '@/ui/components/brand-lockup';
import { Button } from '@/ui/components/button';
import { Card } from '@/ui/components/card';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { IconButton } from '@/ui/components/icon-button';
import { Input } from '@/ui/components/input';
import { Screen } from '@/ui/components/screen';
import { Skeleton } from '@/ui/components/skeleton';

export function DevUiScreen() {
  const previewDevUi = Constants.expoConfig?.extra?.devUi === true;
  if (!__DEV__ && !previewDevUi) return <Redirect href="/" />;
  return <DevUiContent />;
}

const colors = [
  ['background', 'bg-background'],
  ['surface', 'bg-surface'],
  ['surface-muted', 'bg-surface-muted'],
  ['border', 'bg-border'],
  ['border-strong', 'bg-border-strong'],
  ['foreground', 'bg-foreground'],
  ['foreground-secondary', 'bg-foreground-secondary'],
  ['foreground-muted', 'bg-foreground-muted'],
  ['foreground-disabled', 'bg-foreground-disabled'],
  ['primary', 'bg-primary'],
  ['primary-pressed', 'bg-primary-pressed'],
  ['primary-text', 'bg-primary-text'],
  ['primary-soft', 'bg-primary-soft'],
  ['primary-soft-foreground', 'bg-primary-soft-foreground'],
  ['primary-disabled-bg', 'bg-primary-disabled-bg'],
  ['primary-disabled-foreground', 'bg-primary-disabled-foreground'],
  ['on-primary', 'bg-on-primary'],
  ['on-danger', 'bg-on-danger'],
  ['overlay', 'bg-overlay'],
  ['focus-ring', 'bg-focus-ring'],
  ['receipt-surface', 'bg-receipt-surface'],
  ['receipt-foreground', 'bg-receipt-foreground'],
  ['receipt-border', 'bg-receipt-border'],
  ['success', 'bg-success'],
  ['success-strong', 'bg-success-strong'],
  ['success-soft', 'bg-success-soft'],
  ['warning', 'bg-warning'],
  ['warning-strong', 'bg-warning-strong'],
  ['warning-soft', 'bg-warning-soft'],
  ['danger', 'bg-danger'],
  ['danger-strong', 'bg-danger-strong'],
  ['danger-soft', 'bg-danger-soft'],
  ['info', 'bg-info'],
  ['info-strong', 'bg-info-strong'],
  ['info-soft', 'bg-info-soft'],
] as const;

const typeScale = [
  ['display', 'text-display font-bold'],
  ['h1', 'text-h1 font-bold'],
  ['h2', 'text-h2 font-semibold'],
  ['h3', 'text-h3 font-semibold'],
  ['body', 'text-body'],
  ['body-sm', 'text-body-sm'],
  ['caption', 'text-caption font-medium'],
  ['overline', 'text-overline font-semibold uppercase tracking-wider'],
  ['amount-lg', 'text-amount-lg font-bold tabular-nums'],
  ['amount-md', 'text-amount-md font-bold tabular-nums'],
  ['amount-sm', 'text-amount-sm font-semibold tabular-nums'],
  ['receipt', 'text-receipt'],
  ['receipt-strong', 'text-receipt-strong font-bold'],
] as const;

const spacing = [
  ['1', 'w-1'],
  ['2', 'w-2'],
  ['3', 'w-3'],
  ['4', 'w-4'],
  ['5', 'w-5'],
  ['6', 'w-6'],
  ['8', 'w-8'],
  ['10', 'w-10'],
  ['12', 'w-12'],
  ['16', 'w-16'],
] as const;

const radii = [
  ['xs', 'rounded-xs'],
  ['sm', 'rounded-sm'],
  ['md', 'rounded-md'],
  ['lg', 'rounded-lg'],
  ['xl', 'rounded-xl'],
  ['full', 'rounded-full'],
] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text className="text-h2 font-semibold text-foreground">{title}</Text>
      {children}
    </View>
  );
}

function DevUiContent() {
  const { stats } = useDatabase();
  const scheme = useColorScheme();
  const dark = scheme === 'dark';

  useEffect(() => {
    return () => Appearance.setColorScheme('unspecified');
  }, []);

  return (
    <Screen>
      <Header title="Design Gallery" showBack />
      <ScrollView contentContainerClassName="gap-6 p-4 pb-12">
        <Section title="Database">
          <Card className="gap-1">
            <Text className="text-body-sm text-foreground-secondary">
              Schema version: {stats.schemaVersion}
            </Text>
            <Text className="text-body-sm text-foreground-secondary">
              Kategori pengeluaran: {stats.expenseCategories}
            </Text>
          </Card>
        </Section>

        <Section title="Tema">
          <Button
            testID="dev.theme.toggle"
            variant="secondary"
            onPress={() => Appearance.setColorScheme(dark ? 'light' : 'dark')}
          >
            {dark ? 'Ganti ke Light' : 'Ganti ke Dark'}
          </Button>
          <Text className="text-caption text-foreground-muted">Tema aktif: {scheme ?? 'system'}</Text>
        </Section>

        <Section title="Warna">
          <View className="flex-row flex-wrap gap-2">
            {colors.map(([name, className]) => (
              <View key={name} className="w-20 gap-1">
                <View className={cn('h-10 w-full rounded-md border border-border', className)} />
                <Text className="text-caption text-foreground-muted">{name}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Tipografi">
          <Card className="gap-2">
            {typeScale.map(([name, className]) => (
              <Text key={name} className={cn('text-foreground', className)}>
                {name} — Rp15.000
              </Text>
            ))}
          </Card>
        </Section>

        <Section title="Spacing">
          <Card className="gap-2">
            {spacing.map(([name, className]) => (
              <View key={name} className="flex-row items-center gap-3">
                <Text className="w-6 text-caption text-foreground-muted">{name}</Text>
                <View className={cn('h-3 rounded-sm bg-primary', className)} />
              </View>
            ))}
          </Card>
        </Section>

        <Section title="Radius">
          <View className="flex-row flex-wrap gap-3">
            {radii.map(([name, className]) => (
              <View key={name} className="items-center gap-1">
                <View className={cn('h-12 w-12 border border-border bg-surface-muted', className)} />
                <Text className="text-caption text-foreground-muted">{name}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Button">
          <View className="gap-2">
            <Button onPress={() => undefined}>Primary</Button>
            <Button variant="secondary" onPress={() => undefined}>
              Secondary
            </Button>
            <Button variant="ghost" onPress={() => undefined}>
              Ghost
            </Button>
            <Button variant="danger" onPress={() => undefined}>
              Danger
            </Button>
            <Button loading onPress={() => undefined}>
              Loading
            </Button>
            <Button disabled onPress={() => undefined}>
              Disabled
            </Button>
            <View className="flex-row gap-2">
              <Button size="sm" leftIcon={Plus} onPress={() => undefined}>
                Small
              </Button>
              <Button size="md" leftIcon={Check} onPress={() => undefined}>
                Medium
              </Button>
            </View>
            <Button size="lg" rightIcon={Search} onPress={() => undefined}>
              Large
            </Button>
          </View>
        </Section>

        <Section title="Input">
          <Input label="Nama produk" placeholder="Contoh: Gula pasir" />
          <Input
            label="Harga jual"
            placeholder="0"
            keyboardType="number-pad"
            helper="Masukkan harga tanpa titik."
          />
          <Input
            label="SKU"
            placeholder="GM-001"
            error="SKU sudah dipakai produk lain."
            defaultValue="GM-001"
          />
        </Section>

        <Section title="Badge">
          <View className="flex-row flex-wrap gap-2">
            <Badge label="Neutral" />
            <Badge label="Sukses" variant="success" icon={Check} />
            <Badge label="Peringatan" variant="warning" icon={TriangleAlert} />
            <Badge label="Bahaya" variant="danger" icon={CircleAlert} />
            <Badge label="Info" variant="info" />
          </View>
        </Section>

        <Section title="Card">
          <Card className="gap-1">
            <Text className="text-caption text-foreground-muted">Omzet hari ini</Text>
            <Text className="text-amount-lg font-bold tabular-nums text-foreground">Rp0</Text>
            <Text className="text-body-sm text-foreground-secondary">Belum ada transaksi.</Text>
          </Card>
        </Section>

        <Section title="Empty, Error, Skeleton">
          <View className="h-64 overflow-hidden rounded-lg border border-border">
            <EmptyState
              icon={Inbox}
              title="Belum ada produk"
              body="Tambahkan produk pertama untuk mulai berjualan."
              actionLabel="Tambah Produk"
              onAction={() => undefined}
            />
          </View>
          <View className="h-64 overflow-hidden rounded-lg border border-border">
            <ErrorState onRetry={() => undefined} />
          </View>
          <View className="gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-20 w-full" />
          </View>
        </Section>

        <Section title="Header">
          <View className="overflow-hidden rounded-lg border border-border">
            <Header
              title="Contoh Header"
              showBack
              onBack={() => undefined}
              actions={
                <IconButton
                  icon={Search}
                  accessibilityLabel="Cari"
                  onPress={() => undefined}
                />
              }
            />
          </View>
        </Section>

        <Section title="Logo">
          <Card className="gap-4">
            <BrandLockup variant="light" height={28} />
            <View className="rounded-md bg-background p-4">
              <BrandLockup variant="dark" height={28} />
            </View>
          </Card>
        </Section>
      </ScrollView>
    </Screen>
  );
}
