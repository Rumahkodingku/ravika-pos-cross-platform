import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Boxes,
  ChevronRight,
  PieChart,
  ReceiptText,
  ShoppingBag,
  Wallet,
} from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { Header } from '@/ui/components/header';
import { Screen } from '@/ui/components/screen';

const items = [
  {
    name: 'summary',
    title: 'Ringkasan',
    body: 'Omzet, laba kotor, HPP, dan arus kas periode.',
    icon: PieChart,
    route: '/laporan/ringkasan',
  },
  {
    name: 'transactions',
    title: 'Riwayat Transaksi',
    body: 'Daftar transaksi dan total periode.',
    icon: ReceiptText,
    route: '/laporan/transaksi',
  },
  {
    name: 'products',
    title: 'Penjualan Produk',
    body: 'Qty, penjualan neto, HPP, dan laba per produk.',
    icon: ShoppingBag,
    route: '/laporan/produk',
  },
  {
    name: 'stock',
    title: 'Stok',
    body: 'Posisi stok dan nilai persediaan pada satu tanggal.',
    icon: Boxes,
    route: '/laporan/stok',
  },
  {
    name: 'expenses',
    title: 'Pengeluaran',
    body: 'Total pengeluaran per kategori dan metode.',
    icon: Wallet,
    route: '/laporan/pengeluaran',
  },
] as const;

export function ReportHubScreen() {
  const router = useRouter();
  const [muted, foreground] = useCSSVariable([
    '--color-foreground-muted',
    '--color-foreground',
  ]) as (string | undefined)[];

  return (
    <Screen edges={['left', 'right']}>
      <Header title="Laporan" />
      <ScrollView contentContainerClassName="gap-3 p-4 pb-8">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Pressable
              key={item.name}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              testID={`report.hub.${item.name}`}
              onPress={() => router.push(item.route)}
              className="min-h-20 flex-row items-center gap-4 rounded-lg border border-border bg-surface p-4"
            >
              <View className="h-11 w-11 items-center justify-center rounded-full bg-primary-soft">
                <Icon size={22} strokeWidth={2} color={foreground} />
              </View>
              <View className="flex-1 gap-1">
                <Text className="text-body font-semibold text-foreground">{item.title}</Text>
                <Text className="text-body-sm text-foreground-muted">{item.body}</Text>
              </View>
              <ChevronRight size={20} strokeWidth={2} color={muted} />
            </Pressable>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
