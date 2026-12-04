import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { RotateCcw, Share2 } from 'lucide-react-native';

import { formatDateTimeID } from '@/core/domain/date';
import { asRupiah, formatIDR } from '@/core/domain/money';
import { asQtyMilli, formatQty } from '@/core/domain/quantity';
import { useTransactionDetail } from '../hooks/use-pos';
import type { PaymentMethod, TransactionStatus } from '../types';
import { Badge } from '@/ui/components/badge';
import { Button } from '@/ui/components/button';
import { Card } from '@/ui/components/card';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { ScrollScreen } from '@/ui/components/scroll-screen';
import { Skeleton } from '@/ui/components/skeleton';

const statusLabel: Record<TransactionStatus, string> = {
  paid: 'Lunas',
  partially_returned: 'Retur sebagian',
  fully_returned: 'Retur penuh',
};

const statusVariant: Record<TransactionStatus, 'success' | 'warning' | 'danger'> = {
  paid: 'success',
  partially_returned: 'warning',
  fully_returned: 'danger',
};

const methodLabel: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
  transfer: 'Transfer',
};

export function TransactionDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const detail = useTransactionDetail(id ?? '');

  if (detail.isLoading) {
    return (
      <ScrollScreen header={<Header title="Detail Transaksi" showBack />}>
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-32 w-full" />
      </ScrollScreen>
    );
  }

  if (detail.isError || !detail.data) {
    return (
      <ScrollScreen header={<Header title="Detail Transaksi" showBack />}>
        <ErrorState onRetry={() => void detail.refetch()} />
      </ScrollScreen>
    );
  }

  const transaction = detail.data;
  const fullyReturned = transaction.status === 'fully_returned';

  return (
    <ScrollScreen
      header={<Header title="Detail Transaksi" showBack />}
      footer={
        <View className="flex-row gap-2">
          <View className="flex-1">
            <Button
              variant="secondary"
              leftIcon={Share2}
              testID="transaction.detail.share"
              onPress={() => router.push(`/kasir/struk/${transaction.id}`)}
            >
              Struk
            </Button>
          </View>
          {!fullyReturned ? (
            <View className="flex-1">
              <Button
                leftIcon={RotateCcw}
                testID="transaction.detail.return"
                onPress={() => router.push(`/transaksi/${transaction.id}/retur`)}
              >
                Retur
              </Button>
            </View>
          ) : null}
        </View>
      }
    >
      <Card className="gap-2">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1 gap-1">
            <Text className="text-h3 font-semibold text-foreground">{transaction.number}</Text>
            <Text className="text-body-sm text-foreground-muted">
              {formatDateTimeID(transaction.createdAt)}
            </Text>
          </View>
          <Badge
            label={statusLabel[transaction.status]}
            variant={statusVariant[transaction.status]}
          />
        </View>
      </Card>

      <Card className="gap-3">
        <Text className="text-body font-semibold text-foreground">Item</Text>
        {transaction.items.map((item) => (
          <View key={item.id} className="gap-1 border-b border-border pb-3 last:border-b-0 last:pb-0">
            <Text className="text-body-sm font-semibold text-foreground">{item.productName}</Text>
            <View className="flex-row items-center justify-between gap-3">
              <Text className="text-body-sm text-foreground-muted">
                {formatQty(asQtyMilli(item.qtyMilli), item.unit)} x{' '}
                {formatIDR(asRupiah(item.unitPrice))}
              </Text>
              <Text className="text-body-sm tabular-nums text-foreground">
                {formatIDR(asRupiah(item.lineTotal))}
              </Text>
            </View>
            {item.discountShare > 0 ? (
              <Text className="text-caption text-success">
                Diskon item {formatIDR(asRupiah(item.discountShare))}
              </Text>
            ) : null}
            {item.returnedQtyMilli > 0 ? (
              <Text className="text-caption text-warning">
                Diretur {formatQty(asQtyMilli(item.returnedQtyMilli), item.unit)} ·{' '}
                {formatIDR(asRupiah(item.refundedAmount))}
              </Text>
            ) : null}
          </View>
        ))}
      </Card>

      <Card className="gap-2">
        <SummaryRow label="Subtotal" value={transaction.subtotal} />
        {transaction.discountAmount > 0 ? (
          <SummaryRow label="Diskon" value={-transaction.discountAmount} />
        ) : null}
        <View className="border-t border-border pt-2">
          <SummaryRow label="Total" value={transaction.total} strong />
        </View>
      </Card>

      <Card className="gap-2">
        <Text className="text-body font-semibold text-foreground">Pembayaran</Text>
        <SummaryText label="Metode" value={methodLabel[transaction.paymentMethod]} />
        {transaction.paymentMethod === 'cash' && transaction.cashReceived !== null ? (
          <>
            <SummaryText
              label="Uang diterima"
              value={formatIDR(asRupiah(transaction.cashReceived))}
            />
            <SummaryText
              label="Kembalian"
              value={formatIDR(asRupiah(transaction.changeAmount))}
            />
          </>
        ) : null}
      </Card>

      <Card className="gap-2">
        <Text className="text-body font-semibold text-foreground">Retur</Text>
        {transaction.returns.length === 0 ? (
          <Text className="text-body-sm text-foreground-muted">Belum ada retur.</Text>
        ) : (
          transaction.returns.map((ret) => (
            <View key={ret.id} className="gap-0.5 border-b border-border pb-2 last:border-b-0 last:pb-0">
              <Text className="text-body-sm font-semibold text-foreground">{ret.number}</Text>
              <Text className="text-caption text-foreground-muted">
                {formatDateTimeID(ret.createdAt)} · {formatIDR(asRupiah(ret.totalRefund))}
              </Text>
              <Button
                variant="ghost"
                size="sm"
                className="mt-1 self-start px-0"
                onPress={() => router.push(`/retur/${ret.id}/struk`)}
              >
                Lihat Struk Retur
              </Button>
            </View>
          ))
        )}
      </Card>
    </ScrollScreen>
  );
}

function SummaryRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: number;
  strong?: boolean;
}) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text
        className={
          strong ? 'text-body font-bold text-foreground' : 'text-body-sm text-foreground-secondary'
        }
      >
        {label}
      </Text>
      <Text
        className={
          strong
            ? 'text-amount-md font-bold tabular-nums text-foreground'
            : 'text-body-sm tabular-nums text-foreground'
        }
      >
        {value < 0 ? `-${formatIDR(asRupiah(-value))}` : formatIDR(asRupiah(value))}
      </Text>
    </View>
  );
}

function SummaryText({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text className="text-body-sm text-foreground-secondary">{label}</Text>
      <Text className="text-body-sm font-medium text-foreground">{value}</Text>
    </View>
  );
}
