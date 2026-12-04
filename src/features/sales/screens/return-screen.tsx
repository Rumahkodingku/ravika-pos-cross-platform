import { useEffect, useRef, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useCSSVariable } from 'uniwind';

import { AppError } from '@/core/domain/errors';
import { asRupiah, formatIDR } from '@/core/domain/money';
import { parseQtyInput } from '@/core/domain/quantity';
import { useTransactionDetail, useCreateReturn } from '../hooks/use-pos';
import { createSubmitGuard } from '../domain/submit-guard';
import {
  calculateReturnRefund,
  remainingReturnableQty,
} from '../domain/return';
import type { ReturnableItem } from '../domain/return';
import { ReturnLine } from '../components/return-line';
import { Button } from '@/ui/components/button';
import { Card } from '@/ui/components/card';
import { ConfirmDialog } from '@/ui/components/confirm-dialog';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { ScrollScreen } from '@/ui/components/scroll-screen';
import { Skeleton } from '@/ui/components/skeleton';

export function ReturnScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const detail = useTransactionDetail(id ?? '');
  const createReturn = useCreateReturn();
  const guard = useRef(createSubmitGuard());

  const [qtyTexts, setQtyTexts] = useState<Record<string, string>>({});
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [leaveTarget, setLeaveTarget] = useState<'back' | { receiptId: string } | null>(null);
  const [textColor, muted, border] = useCSSVariable([
    '--color-foreground',
    '--color-foreground-muted',
    '--color-border',
  ]) as (string | undefined)[];

  const items = detail.data?.items ?? [];
  const hasInput =
    Object.values(qtyTexts).some((value) => value.trim().length > 0) || reason.trim().length > 0;

  usePreventRemove(hasInput && leaveTarget === null, () => setLeaveOpen(true));

  useEffect(() => {
    if (!leaveTarget) return;
    if (leaveTarget === 'back') router.back();
    else router.replace(`/retur/${leaveTarget.receiptId}/struk`);
  }, [leaveTarget, router]);

  if (detail.isLoading) {
    return (
      <ScrollScreen header={<Header title="Retur" showBack />}>
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-32 w-full" />
      </ScrollScreen>
    );
  }

  if (detail.isError || !detail.data) {
    return (
      <ScrollScreen header={<Header title="Retur" showBack />}>
        <ErrorState onRetry={() => void detail.refetch()} />
      </ScrollScreen>
    );
  }

  const transaction = detail.data;
  const returnable = items.filter((item) => remainingReturnableQty(toReturnable(item)) > 0);

  const previewFor = (item: (typeof items)[number]) => {
    const text = qtyTexts[item.id] ?? '';
    if (!text) return 0;
    const qty = parseQtyInput(text);
    if (qty === null) return 0;
    const result = calculateReturnRefund(toReturnable(item), qty);
    return result.ok ? result.value : 0;
  };

  const totalRefund = items.reduce((total, item) => total + previewFor(item), 0);

  const selectedItems = items
    .map((item) => {
      const text = (qtyTexts[item.id] ?? '').trim();
      const qty = text ? parseQtyInput(text) : null;
      return { item, text, qty };
    })
    .filter((entry) => entry.text.length > 0);

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    for (const entry of selectedItems) {
      const remaining = remainingReturnableQty(toReturnable(entry.item));
      if (entry.qty === null || entry.qty <= 0) {
        nextErrors[entry.item.id] = 'Qty tidak valid.';
      } else if (entry.qty > remaining) {
        nextErrors[entry.item.id] = 'Qty melebihi sisa.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0 && selectedItems.length > 0;
  };

  const submit = async () => {
    setSubmitError(null);
    if (!validate()) {
      if (selectedItems.length === 0) {
        setSubmitError('Pilih minimal satu item untuk diretur.');
      }
      return;
    }

    await guard.current.run(async () => {
      try {
        const result = await createReturn.mutateAsync({
          transactionId: transaction.id,
          items: selectedItems.map((entry) => ({
            transactionItemId: entry.item.id,
            qtyMilli: entry.qty!,
          })),
          reason: reason.trim() || null,
        });
        setLeaveTarget({ receiptId: result.returnId });
      } catch (caught) {
        setSubmitError(
          caught instanceof AppError ? caught.userMessage : 'Retur gagal disimpan.',
        );
      }
    });
  };

  const close = () => {
    if (hasInput) setLeaveOpen(true);
    else router.back();
  };

  return (
    <ScrollScreen
      header={<Header title="Retur" showBack onBack={close} />}
      footer={
        <Button
          testID="return.confirm"
          loading={createReturn.isPending}
          disabled={selectedItems.length === 0 || createReturn.isPending}
          onPress={() => void submit()}
        >
          Konfirmasi Retur
        </Button>
      }
    >
      <Card className="gap-1">
        <Text className="text-body-sm text-foreground-muted">Transaksi asal</Text>
        <Text className="text-h3 font-semibold text-foreground">{transaction.number}</Text>
        <Text className="text-body-sm text-foreground-secondary">
          Pilih qty yang diretur. Refund mengikuti nilai setelah diskon.
        </Text>
      </Card>

      <View className="gap-3">
        {returnable.map((item) => (
          <ReturnLine
            key={item.id}
            item={item}
            qtyText={qtyTexts[item.id] ?? ''}
            onQtyChange={(value) => {
              setQtyTexts((current) => ({ ...current, [item.id]: value }));
              setErrors((current) => ({ ...current, [item.id]: '' }));
            }}
            refundPreview={previewFor(item)}
            error={errors[item.id] || undefined}
          />
        ))}
      </View>

      {returnable.length === 0 ? (
        <Card>
          <Text className="text-body-sm text-foreground-muted">
            Semua item pada transaksi ini sudah diretur.
          </Text>
        </Card>
      ) : null}

      <View className="gap-1.5">
        <Text className="text-body-sm font-medium text-foreground">Alasan (opsional)</Text>
        <TextInput
          testID="return.reason"
          accessibilityLabel="Alasan retur"
          value={reason}
          onChangeText={setReason}
          maxLength={200}
          multiline
          textAlignVertical="top"
          placeholder="Contoh: barang rusak"
          placeholderTextColor={muted}
          className="min-h-24 rounded-md border-2 border-border bg-surface p-3 text-body text-foreground"
          style={{ color: textColor, borderColor: border }}
        />
        <Text className="text-caption text-foreground-muted">{reason.length}/200</Text>
      </View>

      <Card className="gap-1">
        <Text className="text-body-sm text-foreground-muted">Total refund</Text>
        <Text className="text-amount-lg font-bold tabular-nums text-foreground">
          {formatIDR(asRupiah(totalRefund))}
        </Text>
      </Card>

      {submitError ? <Text className="text-body-sm text-danger">{submitError}</Text> : null}

      <ConfirmDialog
        visible={leaveOpen}
        title="Tinggalkan retur?"
        body="Qty atau alasan yang sudah diisi akan hilang."
        confirmLabel="Tinggalkan"
        destructive
        onCancel={() => setLeaveOpen(false)}
        onConfirm={() => {
          setLeaveOpen(false);
          setLeaveTarget('back');
        }}
      />
    </ScrollScreen>
  );
}

function toReturnable(item: {
  id: string;
  productId: string | null;
  qtyMilli: number;
  lineTotal: number;
  returnedQtyMilli: number;
  refundedAmount: number;
}): ReturnableItem {
  return {
    transactionItemId: item.id,
    productId: item.productId,
    qtyMilli: item.qtyMilli,
    lineTotal: item.lineTotal,
    lineCost: 0,
    returnedQtyMilli: item.returnedQtyMilli,
    refundedAmount: item.refundedAmount,
    refundedCost: 0,
  };
}
