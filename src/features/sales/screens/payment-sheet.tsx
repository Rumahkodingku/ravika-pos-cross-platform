import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { AppError } from '@/core/domain/errors';
import { asRupiah, formatIDR } from '@/core/domain/money';
import { formatSignedQty } from '@/core/domain/quantity';
import { useToast } from '@/providers/toast-provider';
import { useCartStore } from '@/stores/cart-store';
import { Button } from '@/ui/components/button';
import { Sheet } from '@/ui/components/sheet';
import { calculateCart, previewCheckout, validateCashPayment } from '../domain/cart';
import { createSubmitGuard } from '../domain/submit-guard';
import { useCheckout } from '../hooks/use-pos';
import { CashKeypad } from '../components/cash-keypad';
import { PaymentMethodCard } from '../components/payment-method-card';
import type { PaymentMethod } from '../types';

type PaymentSheetProps = {
  visible: boolean;
  onClose: () => void;
  onSuccess: (transactionId: string) => void;
};

export function PaymentSheet({ visible, onClose, onSuccess }: PaymentSheetProps) {
  return (
    <Sheet visible={visible} onClose={onClose} snapPoints={['92%']} testID="pos.payment.sheet">
      {visible ? <PaymentForm onSuccess={onSuccess} /> : null}
    </Sheet>
  );
}

function PaymentForm({ onSuccess }: { onSuccess: (transactionId: string) => void }) {
  const lines = useCartStore((state) => state.lines);
  const discount = useCartStore((state) => state.discount);
  const checkout = useCheckout();
  const toast = useToast();
  const guard = useRef(createSubmitGuard());
  const [warning] = useCSSVariable(['--color-warning']) as (string | undefined)[];

  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [cashText, setCashText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const totals = calculateCart(lines, discount);
  const total = totals.ok ? totals.value.total : 0;
  const cashReceived = cashText ? Number(cashText) : 0;

  const cashCheck =
    method === 'cash' && cashText ? validateCashPayment(asRupiah(total), cashReceived) : null;
  const cashInsufficient = cashCheck ? !cashCheck.ok : false;
  const change = cashCheck?.ok ? cashCheck.value.change : 0;

  const preview = previewCheckout(
    lines,
    discount,
    method === 'cash' && cashText
      ? { method: 'cash', cashReceived }
      : { method: 'qris', cashReceived: null },
  );
  const negativeLines = preview.ok ? preview.value.negativeStockLines : [];

  const canSubmit =
    Boolean(method) &&
    !checkout.isPending &&
    Boolean(totals.ok) &&
    (method !== 'cash' || (cashText.length > 0 && !cashInsufficient));

  const submit = async () => {
    if (!method || !canSubmit) return;
    await guard.current.run(async () => {
      setError(null);

      try {
        const result = await checkout.mutateAsync({
          lines: lines.map((line) => ({
            productId: line.productId,
            name: line.name,
            sku: line.sku,
            unit: line.unit,
            unitPrice: line.unitPrice,
            qtyMilli: line.qtyMilli,
            trackStock: line.trackStock,
            stockAtAddMilli: line.stockAtAddMilli,
          })),
          discount,
          payment: {
            method,
            cashReceived: method === 'cash' ? cashReceived : null,
          },
        });
        onSuccess(result.transactionId);
      } catch (caught) {
        const message =
          caught instanceof AppError ? caught.userMessage : 'Transaksi gagal disimpan.';
        setError(message);
        toast(message, 'error');
      }
    });
  };

  return (
    <View className="gap-4">
      <View className="gap-1">
        <Text className="text-body-sm text-foreground-muted">Total pembayaran</Text>
        <Text className="text-display font-bold tabular-nums text-foreground">
          {formatIDR(asRupiah(total))}
        </Text>
        <Text className="text-caption text-foreground-muted">{lines.length} item</Text>
        {!totals.ok ? (
          <Text className="text-body-sm text-danger">{totals.error.userMessage}</Text>
        ) : null}
      </View>

      <View className="gap-2">
        <Text className="text-body-sm font-medium text-foreground">Metode pembayaran</Text>
        <PaymentMethodCard
          value={method}
          onChange={(next) => {
            setMethod(next);
            setCashText('');
            setError(null);
          }}
        />
      </View>

      {method === 'cash' ? (
        <View className="gap-3">
          <CashKeypad value={cashText} onChange={setCashText} total={total} />
          {cashText ? (
            cashInsufficient ? (
              <Text className="text-body-sm font-medium text-danger">
                Uang diterima kurang {formatIDR(asRupiah(total - cashReceived))}.
              </Text>
            ) : (
              <View className="flex-row items-center justify-between gap-3 rounded-md bg-success-soft px-4 py-3">
                <Text className="text-body-sm font-medium text-success">Kembalian</Text>
                <Text className="text-amount-sm font-bold tabular-nums text-success">
                  {formatIDR(asRupiah(change))}
                </Text>
              </View>
            )
          ) : (
            <Text className="text-caption text-foreground-muted">
              Masukkan uang diterima memakai keypad di atas.
            </Text>
          )}
        </View>
      ) : method ? (
        <View className="gap-1 rounded-md bg-primary-soft p-4">
          <Text className="text-body font-semibold text-primary-soft-foreground">
            Konfirmasi pembayaran sudah diterima.
          </Text>
          <Text className="text-body-sm text-primary-soft-foreground">
            Tidak ada kembalian untuk pembayaran non-tunai.
          </Text>
        </View>
      ) : (
        <Text className="text-body-sm text-foreground-muted">
          Pilih metode pembayaran untuk melanjutkan.
        </Text>
      )}

      {negativeLines.length > 0 ? (
        <View className="gap-2 rounded-md bg-warning-soft p-4">
          <View className="flex-row items-center gap-2">
            <TriangleAlert size={20} strokeWidth={2} color={warning} />
            <Text className="text-body font-semibold text-warning">
              Stok boleh minus. Lanjutkan?
            </Text>
          </View>
          {negativeLines.map((line) => (
            <Text key={line.productId} className="text-body-sm text-warning">
              {line.name} akan menjadi{' '}
              {formatSignedQty(
                line.afterMilli,
                lines.find((cartLine) => cartLine.productId === line.productId)?.unit,
              )}.
            </Text>
          ))}
        </View>
      ) : null}

      {error ? <Text className="text-body-sm text-danger">{error}</Text> : null}

      <Button
        testID="pos.payment.confirm"
        disabled={!canSubmit}
        loading={checkout.isPending}
        onPress={() => void submit()}
      >
        {method === 'cash' ? 'Simpan Transaksi' : 'Konfirmasi Lunas'}
      </Button>
    </View>
  );
}
