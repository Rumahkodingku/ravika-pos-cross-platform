import { useCallback } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Banknote, ReceiptText, TrendingUp, Wallet } from 'lucide-react-native';

import { systemClock } from '@/core/domain/clock';
import { formatBusinessDateLongID, nowBusinessDate } from '@/core/domain/date';
import { formatIDRValue } from '@/core/domain/money';
import {
  useBootstrap,
  useBusinessProfile,
  useDismissChecklist,
} from '@/features/system/hooks/use-settings';
import { ChecklistCard } from '@/features/system/components/checklist-card';
import { useDashboard } from '../hooks/use-dashboard';
import { CloseStatusCard } from '../components/close-status-card';
import { CriticalStockList } from '../components/critical-stock-list';
import { DashboardMetricCard } from '../components/dashboard-metric-card';
import { QuickActions } from '../components/quick-actions';
import { TopProductsList } from '../components/top-products-list';
import { BrandLockup } from '@/ui/components/brand-lockup';
import { Card } from '@/ui/components/card';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Screen } from '@/ui/components/screen';
import { Skeleton } from '@/ui/components/skeleton';

export function DashboardScreen() {
  const router = useRouter();
  const today = nowBusinessDate(systemClock);
  const dashboard = useDashboard(today);
  const profile = useBusinessProfile();
  const bootstrap = useBootstrap();
  const dismissChecklist = useDismissChecklist();
  const showChecklist = bootstrap.data ? !bootstrap.data.checklistDismissed : false;
  const refetchDashboard = dashboard.refetch;

  useFocusEffect(
    useCallback(() => {
      void refetchDashboard();
    }, [refetchDashboard]),
  );

  const openClose = () => {
    if (dashboard.data?.closeStatus === 'closed') {
      router.push(`/tutup-buku/ringkasan/${today}`);
      return;
    }
    if (dashboard.data?.closeStatus === 'stale') {
      router.push(`/tutup-buku?date=${today}`);
      return;
    }
    router.push('/tutup-buku');
  };

  return (
    <Screen edges={['left', 'right']}>
      <Header title={profile.data?.name ?? 'Beranda'} leading={<BrandLockup height={20} />} />
      <ScrollView contentContainerClassName="gap-4 p-4 pb-8">
        <Text className="text-body-sm text-foreground-muted">
          {formatBusinessDateLongID(today)}
        </Text>

        {dashboard.isLoading ? (
          <>
            <View className="flex-row gap-3">
              <Skeleton className="h-24 flex-1" />
              <Skeleton className="h-24 flex-1" />
            </View>
            <View className="flex-row gap-3">
              <Skeleton className="h-24 flex-1" />
              <Skeleton className="h-24 flex-1" />
            </View>
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-32 w-full" />
          </>
        ) : dashboard.isError || !dashboard.data ? (
          <ErrorState onRetry={() => void dashboard.refetch()} />
        ) : (
          <>
            <View className="flex-row gap-3">
              <DashboardMetricCard
                label="Penjualan neto"
                value={formatIDRValue(dashboard.data.salesNet)}
                icon={TrendingUp}
                testID="dashboard.metric.sales-net"
              />
              <DashboardMetricCard
                label="Transaksi"
                value={String(dashboard.data.transactionCount)}
                icon={ReceiptText}
                testID="dashboard.metric.transactions"
              />
            </View>
            <View className="flex-row gap-3">
              <DashboardMetricCard
                label="Laba kotor"
                value={formatIDRValue(dashboard.data.grossProfit)}
                icon={Banknote}
                tone={dashboard.data.grossProfit < 0 ? 'danger' : 'success'}
                testID="dashboard.metric.gross-profit"
              />
              <DashboardMetricCard
                label="Pengeluaran"
                value={formatIDRValue(dashboard.data.expenses)}
                icon={Wallet}
                testID="dashboard.metric.expenses"
              />
            </View>

            <DashboardMetricCard
              label="Kas seharusnya"
              value={formatIDRValue(dashboard.data.expectedCash)}
              helper="Kas awal + penjualan tunai - refund tunai - pengeluaran tunai."
              tone={dashboard.data.expectedCash < 0 ? 'danger' : 'default'}
              testID="dashboard.metric.expected-cash"
            />

            <QuickActions
              onCashier={() => router.push('/kasir')}
              onAddProduct={() => router.push('/produk/baru')}
              onExpense={() => router.push('/pengeluaran')}
              onClose={openClose}
            />

            <CloseStatusCard
              status={dashboard.data.closeStatus}
              actualCash={dashboard.data.closeActualCash}
              onPress={openClose}
            />

            {dashboard.data.productCount === 0 ? (
              <Card className="gap-3">
                <Text className="text-body font-semibold text-foreground">Belum ada produk</Text>
                <Text className="text-body-sm text-foreground-muted">
                  Tambah produk pertama agar bisa mulai berjualan.
                </Text>
                <Text
                  accessibilityRole="button"
                  onPress={() => router.push('/produk/baru')}
                  className="min-h-11 text-body-sm font-semibold text-primary-text"
                >
                  Tambah Produk
                </Text>
              </Card>
            ) : null}

            {dashboard.data.todayTransactionCount === 0 ? (
              <Card className="gap-3">
                <Text className="text-body font-semibold text-foreground">
                  Belum ada transaksi hari ini
                </Text>
                <Text className="text-body-sm text-foreground-muted">
                  Buka Kasir untuk mencatat penjualan pertama hari ini.
                </Text>
                <Text
                  accessibilityRole="button"
                  onPress={() => router.push('/kasir')}
                  className="min-h-11 text-body-sm font-semibold text-primary-text"
                >
                  Buka Kasir
                </Text>
              </Card>
            ) : null}

            <CriticalStockList
              rows={dashboard.data.criticalStock}
              onPress={(id) => router.push(`/produk/${id}`)}
            />

            <TopProductsList
              rows={dashboard.data.topProducts}
              onPress={(id) => router.push(`/produk/${id}`)}
            />

            {showChecklist ? (
              <ChecklistCard
                onAddProduct={() => router.push('/produk/baru')}
                onSetMinStock={() => router.push('/produk')}
                onFirstTransaction={() => router.push('/kasir')}
                onDismiss={() => dismissChecklist.mutate()}
              />
            ) : null}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
