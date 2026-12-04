import { Image, Text, View } from 'react-native';

import { formatDateTimeID } from '@/core/domain/date';
import { asRupiah, formatIDR } from '@/core/domain/money';
import { asQtyMilli, formatQty } from '@/core/domain/quantity';
import { logoAssets } from '@/ui/theme/logo';
import type {
  PaymentMethod,
  ReturnReceiptData,
  SaleReceiptData,
  TransactionDetail,
} from '../types';

type ReceiptTemplateProps =
  | { kind: 'sale'; data: SaleReceiptData }
  | { kind: 'return'; data: ReturnReceiptData };

const paymentLabel: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
  transfer: 'Transfer',
};

function Divider() {
  return <View className="border-t border-dashed border-receipt-border" />;
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text
        className={
          strong
            ? 'text-receipt-strong font-bold text-receipt-foreground'
            : 'text-receipt text-receipt-foreground'
        }
      >
        {label}
      </Text>
      <Text
        className={
          strong
            ? 'text-receipt-strong font-bold tabular-nums text-receipt-foreground'
            : 'text-receipt tabular-nums text-receipt-foreground'
        }
      >
        {value}
      </Text>
    </View>
  );
}

function ProfileHeader({ profile }: { profile: SaleReceiptData['profile'] }) {
  return (
    <View className="items-center gap-1">
      <Image
        accessibilityIgnoresInvertColors
        source={logoAssets.black}
        style={{ width: 24, height: 24 }}
        resizeMode="contain"
      />
      <Text className="text-center text-receipt-strong font-bold text-receipt-foreground">
        {profile.name}
      </Text>
      {profile.address ? (
        <Text className="text-center text-receipt text-receipt-foreground">{profile.address}</Text>
      ) : null}
      {profile.phone ? (
        <Text className="text-center text-receipt text-receipt-foreground">{profile.phone}</Text>
      ) : null}
    </View>
  );
}

function SaleItems({ transaction }: { transaction: TransactionDetail }) {
  return (
    <View className="gap-3">
      {transaction.items.map((item) => (
        <View key={item.id} className="gap-1">
          <Text className="text-receipt-strong font-semibold text-receipt-foreground">
            {item.productName}
          </Text>
          <View className="flex-row items-center justify-between gap-3">
            <Text className="text-receipt text-receipt-foreground">
              {formatQty(asQtyMilli(item.qtyMilli), item.unit)} x {formatIDR(asRupiah(item.unitPrice))}
            </Text>
            <Text className="text-receipt tabular-nums text-receipt-foreground">
              {formatIDR(asRupiah(item.lineSubtotal))}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function ReceiptTemplate(props: ReceiptTemplateProps) {
  if (props.kind === 'sale') {
    const { transaction, profile } = props.data;
    return (
      <View className="gap-4 bg-receipt-surface p-6">
        <ProfileHeader profile={profile} />
        <View className="gap-1">
          <Text className="text-receipt-strong font-bold text-receipt-foreground">
            {transaction.number}
          </Text>
          <Text className="text-receipt text-receipt-foreground">
            {formatDateTimeID(transaction.createdAt)}
          </Text>
        </View>
        <Divider />
        <SaleItems transaction={transaction} />
        <Divider />
        <View className="gap-1">
          <Row label="Subtotal" value={formatIDR(asRupiah(transaction.subtotal))} />
          {transaction.discountAmount > 0 ? (
            <Row
              label="Diskon"
              value={`-${formatIDR(asRupiah(transaction.discountAmount))}`}
            />
          ) : null}
          <Row label="Total" value={formatIDR(asRupiah(transaction.total))} strong />
        </View>
        <Divider />
        <View className="gap-1">
          <Row label="Metode" value={paymentLabel[transaction.paymentMethod]} />
          {transaction.paymentMethod === 'cash' && transaction.cashReceived !== null ? (
            <>
              <Row label="Uang diterima" value={formatIDR(asRupiah(transaction.cashReceived))} />
              <Row label="Kembali" value={formatIDR(asRupiah(transaction.changeAmount))} />
            </>
          ) : null}
        </View>
        <Divider />
        <Text className="text-center text-receipt text-receipt-foreground">
          {profile.receiptFooter}
        </Text>
      </View>
    );
  }

  const { return: ret, profile } = props.data;
  return (
    <View className="gap-4 bg-receipt-surface p-6">
      <ProfileHeader profile={profile} />
      <View className="gap-1">
        <Text className="text-receipt-strong font-bold text-receipt-foreground">STRUK RETUR</Text>
        <Text className="text-receipt-strong font-bold text-receipt-foreground">{ret.number}</Text>
        <Text className="text-receipt text-receipt-foreground">Transaksi: {ret.transactionNumber}</Text>
        <Text className="text-receipt text-receipt-foreground">
          {formatDateTimeID(ret.createdAt)}
        </Text>
      </View>
      <Divider />
      <View className="gap-3">
        {ret.items.map((item) => (
          <View key={item.id} className="gap-1">
            <Text className="text-receipt-strong font-semibold text-receipt-foreground">
              {item.productName}
            </Text>
            <View className="flex-row items-center justify-between gap-3">
              <Text className="text-receipt text-receipt-foreground">
                {formatQty(asQtyMilli(item.qtyMilli), item.unit)}
              </Text>
              <Text className="text-receipt tabular-nums text-receipt-foreground">
                {formatIDR(asRupiah(item.refundAmount))}
              </Text>
            </View>
          </View>
        ))}
      </View>
      <Divider />
      <Row label="Total refund" value={formatIDR(asRupiah(ret.totalRefund))} strong />
      <Row label="Metode refund" value={paymentLabel[ret.refundMethod]} />
      {ret.reason ? <Row label="Alasan" value={ret.reason} /> : null}
      <Divider />
      <Text className="text-center text-receipt text-receipt-foreground">
        {profile.receiptFooter}
      </Text>
    </View>
  );
}
