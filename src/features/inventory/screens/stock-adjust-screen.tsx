import { useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCSSVariable } from 'uniwind';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';

import { AppError, ValidationError } from '@/core/domain/errors';
import { formatSignedQty, parseQtyInput } from '@/core/domain/quantity';
import { useProduct } from '@/features/catalog/hooks/use-products';
import { useAdjustStock } from '../hooks/use-stock';
import { ADJUSTMENT_REASONS, ADJUSTMENT_REASON_LABELS } from '../services/stock.service';
import type { AdjustmentReason } from '../types';
import { Button } from '@/ui/components/button';
import { Card } from '@/ui/components/card';
import { Chip } from '@/ui/components/chip';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Input } from '@/ui/components/input';
import { QuantityInput } from '@/ui/components/quantity-input';
import { ScrollScreen } from '@/ui/components/scroll-screen';
import { Select } from '@/ui/components/select';

export function StockAdjustScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const productId = typeof params.id === 'string' ? params.id : '';
  const product = useProduct(productId);
  const adjust = useAdjustStock();
  const [direction, setDirection] = useState<'in' | 'out'>('in');
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState<AdjustmentReason>('restock');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, danger] = useCSSVariable([
    '--color-success',
    '--color-danger',
  ]) as (string | undefined)[];

  if (product.isLoading) {
    return (
      <ScrollScreen header={<Header title="Sesuaikan Stok" showBack />}>
        <Text className="text-body text-foreground-muted">Memuat produk...</Text>
      </ScrollScreen>
    );
  }

  if (product.isError || !product.data) {
    return (
      <ScrollScreen header={<Header title="Sesuaikan Stok" showBack />}>
        <ErrorState title="Produk tidak ditemukan" body="Produk mungkin sudah dihapus." />
      </ScrollScreen>
    );
  }

  const parsedQty = parseQtyInput(qty);
  const change = parsedQty ? (direction === 'in' ? parsedQty : -parsedQty) : 0;
  const after = product.data.stockMilli + change;

  const submit = async () => {
    setError(null);
    if (!parsedQty || parsedQty <= 0) return setError('Qty harus lebih dari 0.');

    try {
      await adjust.mutateAsync({
        productId,
        direction,
        qtyMilli: parsedQty,
        reason,
        note: note.trim() || null,
      });
      router.back();
    } catch (caught) {
      setError(
        caught instanceof ValidationError
          ? Object.values(caught.details)[0] ?? caught.userMessage
          : caught instanceof AppError
            ? caught.userMessage
            : 'Stok gagal disesuaikan.',
      );
    }
  };

  return (
    <ScrollScreen
      header={<Header title="Sesuaikan Stok" showBack />}
      footer={
        <Button
          testID="stock.adjust.save"
          onPress={() => void submit()}
          loading={adjust.isPending}
          disabled={adjust.isPending || !product.data.trackStock}
        >
          Simpan Penyesuaian
        </Button>
      }
    >
      <Card className="gap-1">
        <Text className="text-body font-semibold text-foreground">{product.data.name}</Text>
        <Text className="text-body-sm text-foreground-muted">
          Stok saat ini: {formatSignedQty(product.data.stockMilli, product.data.unit)}
        </Text>
      </Card>

      {!product.data.trackStock ? (
        <Text className="text-body-sm text-danger">Produk ini tidak melacak stok.</Text>
      ) : (
        <>
          <View className="flex-row gap-2">
            <Chip
              label="Masuk"
              selected={direction === 'in'}
              onPress={() => setDirection('in')}
              testID="stock.adjust.direction-in"
            />
            <Chip
              label="Keluar"
              selected={direction === 'out'}
              onPress={() => setDirection('out')}
              testID="stock.adjust.direction-out"
            />
          </View>

          <QuantityInput
            label="Qty"
            testID="stock.adjust.qty"
            value={qty}
            onChangeText={setQty}
            unit={product.data.unit}
            error={error ?? undefined}
            helper="Boleh desimal, maksimal 3 angka di belakang koma."
          />

          <Select
            label="Alasan"
            testID="stock.adjust.reason"
            value={reason}
            options={ADJUSTMENT_REASONS.map((value) => ({
              value,
              label: ADJUSTMENT_REASON_LABELS[value],
            }))}
            onChange={(value) => setReason(value as AdjustmentReason)}
          />

          <Input
            label="Catatan (opsional)"
            testID="stock.adjust.note"
            value={note}
            onChangeText={setNote}
            multiline
            maxLength={200}
            helper={`${note.length}/200`}
          />

          <Card className="gap-1">
            <Text className="text-caption text-foreground-muted">Stok setelah</Text>
            <View className="flex-row items-center gap-2">
              {direction === 'in' ? (
                <ArrowUpRight size={20} strokeWidth={2} color={success} />
              ) : (
                <ArrowDownLeft size={20} strokeWidth={2} color={danger} />
              )}
              <Text className="text-amount-md font-semibold tabular-nums text-foreground">
                {formatSignedQty(after, product.data.unit)}
              </Text>
            </View>
            {after < 0 ? (
              <Text className="text-caption text-danger">
                Stok akan menjadi negatif. Tetap bisa disimpan, tetapi periksa kembali.
              </Text>
            ) : null}
          </Card>
        </>
      )}
    </ScrollScreen>
  );
}
