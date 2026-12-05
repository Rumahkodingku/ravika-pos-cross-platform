import { Image, Text, View } from 'react-native';

import { formatBusinessDateLongID, formatDateTimeID } from '@/core/domain/date';
import { asRupiah, formatIDR, formatIDRValue } from '@/core/domain/money';
import type { CloseRecapProfile } from '../domain/close-recap-text';
import type { DailyCloseRecap } from '../types';
import { logoAssets } from '@/ui/theme/logo';

type CloseRecapDocumentProps = {
  data: DailyCloseRecap;
  profile: CloseRecapProfile;
};

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <View className="min-h-8 flex-row items-start justify-between gap-4 py-1">
      <Text
        className={
          strong
            ? 'flex-1 text-receipt-strong font-bold text-receipt-foreground'
            : 'flex-1 text-receipt text-receipt-foreground'
        }
      >
        {label}
      </Text>
      <Text
        className={
          strong
            ? 'text-right text-receipt-strong font-bold tabular-nums text-receipt-foreground'
            : 'text-right text-receipt tabular-nums text-receipt-foreground'
        }
      >
        {value}
      </Text>
    </View>
  );
}

function Divider() {
  return <View className="border-t border-dashed border-receipt-border" />;
}

export function CloseRecapDocument({ data, profile }: CloseRecapDocumentProps) {
  return (
    <View className="gap-4 bg-receipt-surface p-6">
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
          <Text className="text-center text-receipt text-receipt-foreground">
            {profile.address}
          </Text>
        ) : null}
        {profile.phone ? (
          <Text className="text-center text-receipt text-receipt-foreground">{profile.phone}</Text>
        ) : null}
      </View>

      <View className="gap-1">
        <Text className="text-receipt-strong font-bold text-receipt-foreground">
          REKAP TUTUP BUKU
        </Text>
        <Text className="text-receipt text-receipt-foreground">
          {formatBusinessDateLongID(data.businessDate)}
        </Text>
      </View>

      <Divider />

      <View className="gap-0.5">
        <Row label="Kas awal" value={formatIDR(asRupiah(data.openingCash))} />
        <Row label="Penjualan tunai" value={formatIDR(asRupiah(data.cashSales))} />
        <Row label="Penjualan non-tunai" value={formatIDR(asRupiah(data.nonCashSales))} />
        <Row label="Refund tunai" value={formatIDR(asRupiah(data.cashRefunds))} />
        <Row label="Refund non-tunai" value={formatIDR(asRupiah(data.nonCashRefunds))} />
        <Row label="Pengeluaran tunai" value={formatIDR(asRupiah(data.cashExpenses))} />
        <Row label="Pengeluaran non-tunai" value={formatIDR(asRupiah(data.nonCashExpenses))} />
      </View>

      <Divider />

      <View className="gap-0.5">
        <Row label="Kas seharusnya" value={formatIDR(asRupiah(data.expectedCash))} strong />
        <Row label="Kas fisik" value={formatIDR(asRupiah(data.actualCash))} strong />
        <Row
          label="Selisih"
          value={data.difference === 0 ? 'Pas' : formatIDRValue(data.difference)}
          strong
        />
      </View>

      {data.note ? (
        <View className="gap-1">
          <Text className="text-receipt-strong font-semibold text-receipt-foreground">Catatan</Text>
          <Text className="text-receipt text-receipt-foreground">{data.note}</Text>
        </View>
      ) : null}

      {data.isStale ? (
        <Text className="text-receipt-strong font-bold text-danger">Perlu tutup ulang</Text>
      ) : null}

      <Divider />
      <Text className="text-center text-receipt text-receipt-foreground">
        Ditutup {formatDateTimeID(data.closedAt)}
      </Text>
    </View>
  );
}
