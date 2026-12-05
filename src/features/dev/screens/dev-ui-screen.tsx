import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import Constants from 'expo-constants';
import { Appearance, ScrollView, Text, useColorScheme, View } from 'react-native';
import { Redirect } from 'expo-router';
import { Check, CircleAlert, Inbox, Plus, Search, TriangleAlert } from 'lucide-react-native';

import { useDatabase } from '@/providers/database-provider';
import { cn } from '@/core/utils/cn';
import { asRupiah } from '@/core/domain/money';
import { asQtyMilli } from '@/core/domain/quantity';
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
import { CurrencyInput } from '@/ui/components/currency-input';
import { QuantityInput } from '@/ui/components/quantity-input';
import { Select } from '@/ui/components/select';
import { SwitchRow } from '@/ui/components/switch-row';
import { Chip } from '@/ui/components/chip';
import { ConfirmDialog } from '@/ui/components/confirm-dialog';
import { PinKeypad } from '@/features/system/components/pin-keypad';
import { CloseStatusCard } from '@/features/dashboard/components/close-status-card';
import { DashboardMetricCard } from '@/features/dashboard/components/dashboard-metric-card';
import { ExpenseRow } from '@/features/finance/components/expense-row';
import { CloseSummary } from '@/features/finance/components/close-summary';
import { HppWarning } from '@/features/reports/components/hpp-warning';
import { DatePickerSheet } from '@/ui/components/date-picker-sheet';
import { DateRangeChips } from '@/ui/components/date-range-chips';
import { ReportRow } from '@/ui/components/report-row';
import type { DateRange, DateRangePreset } from '@/core/domain/date-range';
import { ProductRow } from '@/features/catalog/components/product-row';
import { StockMovementRow } from '@/features/inventory/components/stock-movement-row';
import { CartLine } from '@/features/sales/components/cart-line';
import { CartSummaryBar } from '@/features/sales/components/cart-summary-bar';
import { CashKeypad } from '@/features/sales/components/cash-keypad';
import { PaymentMethodCard } from '@/features/sales/components/payment-method-card';
import { PosProductCard } from '@/features/sales/components/pos-product-card';
import { ReceiptTemplate } from '@/features/sales/components/receipt-template';
import { TransactionRow } from '@/features/sales/components/transaction-row';
import type { ProductListRow } from '@/features/catalog/types';
import type {
  CartLine as CartLineData,
  PosProduct,
  SaleReceiptData,
  TransactionListRow,
} from '@/features/sales/types';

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

const sampleProduct: ProductListRow = {
  id: 'demo-product',
  name: 'Gula Pasir',
  sku: 'GULA-1',
  categoryId: null,
  categoryName: 'Sembako',
  sellPrice: 15000,
  costPrice: 10000,
  unit: 'kg',
  trackStock: true,
  stockMilli: 1500,
  minStockMilli: 2000,
  isFavorite: true,
  isActive: true,
  createdAt: '2026-12-03T00:00:00.000Z',
  updatedAt: '2026-12-03T00:00:00.000Z',
};

const samplePosProduct: PosProduct = {
  id: 'demo-pos-product',
  name: 'Gula Pasir',
  sku: 'GULA-1',
  categoryId: null,
  categoryName: 'Sembako',
  sellPrice: 15000,
  unit: 'kg',
  trackStock: true,
  stockMilli: 1500,
  minStockMilli: 2000,
  isFavorite: true,
};

const sampleCartLine: CartLineData = {
  productId: 'demo-cart-product',
  name: 'Gula Pasir',
  sku: 'GULA-1',
  unit: 'kg',
  unitPrice: asRupiah(15000),
  qtyMilli: asQtyMilli(500),
  trackStock: true,
  stockAtAddMilli: 1500,
};

const sampleTransactionRow: TransactionListRow = {
  id: 'demo-transaction',
  number: 'TRX-20261203-0001',
  businessDate: '2026-12-03',
  createdAt: '2026-12-03T02:00:00.000Z',
  total: 25000,
  paymentMethod: 'qris',
  status: 'partially_returned',
  itemCount: 2,
};

const sampleReceipt: SaleReceiptData = {
  profile: {
    name: 'Toko Ravi',
    address: 'Jl. Melati 1',
    phone: '08123456789',
    receiptFooter: 'Terima kasih',
  },
  transaction: {
    id: 'demo-receipt',
    number: 'TRX-20261203-0001',
    businessDate: '2026-12-03',
    createdAt: '2026-12-03T02:00:00.000Z',
    subtotal: 30000,
    discountType: 'nominal',
    discountValue: 5000,
    discountAmount: 5000,
    total: 25000,
    paymentMethod: 'cash',
    cashReceived: 50000,
    changeAmount: 25000,
    status: 'paid',
    itemCount: 1,
    items: [
      {
        id: 'demo-item',
        productId: 'demo-pos-product',
        productName: 'Gula Pasir',
        sku: 'GULA-1',
        unit: 'kg',
        qtyMilli: 2000,
        unitPrice: 15000,
        lineSubtotal: 30000,
        discountShare: 5000,
        lineTotal: 25000,
        returnedQtyMilli: 0,
        refundedAmount: 0,
      },
    ],
    returns: [],
  },
};

const sampleExpense = {
  id: 'demo-expense',
  businessDate: '2026-12-05',
  categoryId: 'demo-category',
  categoryName: 'Operasional',
  amount: 25000,
  paymentMethod: 'cash' as const,
  note: 'Gas dan air minum',
  createdAt: '2026-12-05T02:00:00.000Z',
  updatedAt: '2026-12-05T02:00:00.000Z',
};

const sampleMovement = {
  id: 'demo-movement',
  type: 'adjustment_in' as const,
  qtyChangeMilli: 2000,
  stockBeforeMilli: 10000,
  stockAfterMilli: 12000,
  reason: 'Restock',
  note: 'Dari supplier',
  businessDate: '2026-12-03',
  createdAt: '2026-12-03T02:00:00.000Z',
};

function DevUiContent() {
  const { stats } = useDatabase();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectValue, setSelectValue] = useState<string | null>('retail');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris' | 'transfer' | null>('cash');
  const [cashText, setCashText] = useState('50000');
  const [rangePreset, setRangePreset] = useState<DateRangePreset>('month');
  const [range, setRange] = useState<DateRange>({ from: '2026-12-01', to: '2026-12-05' });
  const [datePickerOpen, setDatePickerOpen] = useState(false);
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
          <Text className="text-caption text-foreground-muted">
            Tema aktif: {scheme ?? 'system'}
          </Text>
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
                <View
                  className={cn('h-12 w-12 border border-border bg-surface-muted', className)}
                />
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

        <Section title="M1 Components">
          <CurrencyInput label="Harga jual" value="15000" onChangeText={() => undefined} />
          <QuantityInput label="Qty" value="1,5" onChangeText={() => undefined} unit="kg" />
          <Select
            label="Jenis usaha"
            value={selectValue}
            onChange={setSelectValue}
            options={[
              { value: 'retail', label: 'Retail / toko' },
              { value: 'fnb', label: 'Makanan & minuman' },
            ]}
          />
          <SwitchRow label="Lacak stok" value onValueChange={() => undefined} />
          <View className="flex-row flex-wrap gap-2">
            <Chip label="Aktif" selected onPress={() => undefined} />
            <Chip label="Nonaktif" onPress={() => undefined} />
            <Chip label="Stok kritis" onPress={() => undefined} />
          </View>
          <View className="overflow-hidden rounded-lg border border-border">
            <ProductRow product={sampleProduct} onPress={() => undefined} />
            <StockMovementRow movement={sampleMovement} />
          </View>
          <Button variant="secondary" onPress={() => setConfirmOpen(true)}>
            Buka ConfirmDialog
          </Button>
          <ConfirmDialog
            visible={confirmOpen}
            title="Hapus data?"
            body="Contoh dialog konfirmasi destruktif."
            confirmLabel="Hapus"
            destructive
            requireText="HAPUS"
            onCancel={() => setConfirmOpen(false)}
            onConfirm={() => setConfirmOpen(false)}
          />
          <View className="rounded-lg border border-border p-4">
            <PinKeypad onSubmit={() => undefined} onForgot={() => undefined} />
          </View>
        </Section>

        <Section title="M2 POS">
          <View className="flex-row gap-3">
            <View className="flex-1">
              <PosProductCard product={samplePosProduct} onPress={() => undefined} />
            </View>
            <View className="flex-1" />
          </View>
          <CartLine
            line={sampleCartLine}
            onQtyChange={() => undefined}
            onRemove={() => undefined}
          />
          <View className="overflow-hidden rounded-md border border-border">
            <CartSummaryBar
              itemCount={2}
              total={45000}
              onOpenCart={() => undefined}
              onCheckout={() => undefined}
            />
          </View>
          <PaymentMethodCard value={paymentMethod} onChange={setPaymentMethod} />
          <CashKeypad value={cashText} onChange={setCashText} total={45000} />
          <View className="overflow-hidden rounded-md border border-border">
            <TransactionRow transaction={sampleTransactionRow} onPress={() => undefined} />
          </View>
        </Section>

        <Section title="Struk">
          <View className="overflow-hidden rounded-lg border border-receipt-border">
            <ReceiptTemplate kind="sale" data={sampleReceipt} />
          </View>
        </Section>

        <Section title="M3 Finance">
          <DateRangeChips
            preset={rangePreset}
            range={range}
            onChange={(preset, next) => {
              setRangePreset(preset);
              setRange(next);
            }}
          />
          <Button variant="secondary" onPress={() => setDatePickerOpen(true)}>
            Buka DatePickerSheet
          </Button>
          <DatePickerSheet
            visible={datePickerOpen}
            mode="single"
            initialRange={{ from: '2026-12-05', to: '2026-12-05' }}
            maxDate="2026-12-05"
            onClose={() => setDatePickerOpen(false)}
            onApply={(next) => {
              setRangePreset('custom');
              setRange(next);
              setDatePickerOpen(false);
            }}
          />
          <Card className="gap-0">
            <ReportRow label="Omzet bersih" value="Rp1.250.000" />
            <ReportRow label="Retur" value="-Rp50.000" tone="danger" />
            <ReportRow label="Laba kotor" value="Rp450.000" strong tone="success" divider={false} />
          </Card>
          <View className="flex-row gap-3">
            <DashboardMetricCard label="Penjualan neto" value="Rp750.000" />
            <DashboardMetricCard label="Transaksi" value="24" />
          </View>
          <View className="overflow-hidden rounded-lg border border-border">
            <ExpenseRow expense={sampleExpense} onPress={() => undefined} />
          </View>
          <CloseSummary
            components={{
              cashSales: 500000,
              nonCashSales: 250000,
              cashRefunds: 50000,
              nonCashRefunds: 0,
              cashExpenses: 100000,
              nonCashExpenses: 20000,
            }}
            expectedCash={350000}
          />
          <HppWarning />
          <CloseStatusCard status="closed" actualCash={350000} onPress={() => undefined} />
        </Section>

        <Section title="Header">
          <View className="overflow-hidden rounded-lg border border-border">
            <Header
              title="Contoh Header"
              showBack
              onBack={() => undefined}
              actions={
                <IconButton icon={Search} accessibilityLabel="Cari" onPress={() => undefined} />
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
