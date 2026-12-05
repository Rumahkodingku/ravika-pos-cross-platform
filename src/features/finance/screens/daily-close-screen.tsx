import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CalendarDays, History } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { systemClock } from '@/core/domain/clock';
import { formatBusinessDateID, nowBusinessDate } from '@/core/domain/date';
import { AppError } from '@/core/domain/errors';
import { parseIDRInput } from '@/core/domain/money';
import { calculateExpectedCash } from '../domain/daily-close';
import { useCloseDates, useDailyClose, useSaveDailyClose } from '../hooks/use-daily-close';
import { Button } from '@/ui/components/button';
import { Card } from '@/ui/components/card';
import { ConfirmDialog } from '@/ui/components/confirm-dialog';
import { CurrencyInput } from '@/ui/components/currency-input';
import { DatePickerSheet } from '@/ui/components/date-picker-sheet';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { IconButton } from '@/ui/components/icon-button';
import { Input } from '@/ui/components/input';
import { ScrollScreen } from '@/ui/components/scroll-screen';
import { Skeleton } from '@/ui/components/skeleton';
import { CloseSummary } from '../components/close-summary';

export function DailyCloseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ date?: string }>();
  const today = nowBusinessDate(systemClock);
  const [date, setDate] = useState(typeof params.date === 'string' ? params.date : today);
  const close = useDailyClose(date);
  const closeDates = useCloseDates();
  const save = useSaveDailyClose();

  const [openingCash, setOpeningCash] = useState('');
  const [actualCash, setActualCash] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const hydrated = useRef<string | null>(null);
  const muted = useCSSVariable('--color-foreground-muted') as string | undefined;

  useEffect(() => {
    if (!close.data || hydrated.current === close.data.businessDate) return;
    hydrated.current = close.data.businessDate;
    setOpeningCash(String(close.data.openingCash));
    setActualCash(close.data.actualCash === null ? '' : String(close.data.actualCash));
    setNote(close.data.note ?? '');
    setError(null);
  }, [close.data]);

  const components = close.data?.components;
  const opening = parseIDRInput(openingCash);
  const actual = parseIDRInput(actualCash);
  const expected =
    components && opening !== null
      ? calculateExpectedCash({
          openingCash: opening,
          cashSales: components.cashSales,
          cashRefunds: components.cashRefunds,
          cashExpenses: components.cashExpenses,
        })
      : 0;
  const difference = actual !== null ? actual - expected : null;
  const canSave =
    Boolean(close.data) && opening !== null && actual !== null && expected >= 0 && !save.isPending;

  const submit = async (confirmed = false) => {
    if (!close.data || opening === null || actual === null) return;
    if (close.data.existing && !confirmed) {
      setConfirmOpen(true);
      return;
    }
    setError(null);
    try {
      await save.mutateAsync({
        businessDate: date,
        openingCash: opening,
        actualCash: actual,
        note: note.trim() ? note.trim() : null,
      });
      router.replace(`/tutup-buku/ringkasan/${date}`);
    } catch (caught) {
      setError(caught instanceof AppError ? caught.userMessage : 'Tutup buku gagal disimpan.');
    }
  };

  return (
    <ScrollScreen
      header={
        <Header
          title="Tutup Buku"
          showBack
          actions={
            <IconButton
              icon={History}
              accessibilityLabel="Riwayat tutup buku"
              testID="close.history"
              onPress={() => router.push('/tutup-buku/riwayat')}
            />
          }
        />
      }
      footer={
        <Button
          testID="close.save"
          disabled={!canSave}
          loading={save.isPending}
          onPress={() => void submit()}
        >
          {close.data?.existing ? 'Tutup Ulang' : 'Simpan Tutup Buku'}
        </Button>
      }
    >
      <View className="gap-1.5">
        <Text className="text-body-sm font-medium text-foreground">Tanggal</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Tanggal ${formatBusinessDateID(date)}`}
          testID="close.date"
          onPress={() => setPickerOpen(true)}
          className="h-12 flex-row items-center justify-between gap-2 rounded-md border-2 border-border bg-surface px-3"
        >
          <Text className="text-body text-foreground">{formatBusinessDateID(date)}</Text>
          <CalendarDays size={20} strokeWidth={2} color={muted} />
        </Pressable>
        <Text className="text-caption text-foreground-muted">
          Pilih hari ini, tanggal setelah tutup buku terakhir, atau tanggal snapshot untuk tutup
          ulang.
        </Text>
      </View>

      {close.isLoading ? (
        <View className="gap-3">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </View>
      ) : close.isError || !close.data || !components ? (
        <ErrorState onRetry={() => void close.refetch()} />
      ) : (
        <>
          {close.data.isStale ? (
            <View className="rounded-lg border border-warning bg-warning-soft p-4">
              <Text className="text-body-sm font-semibold text-warning">Perlu tutup ulang</Text>
              <Text className="mt-1 text-body-sm text-foreground-secondary">
                Ada transaksi atau pengeluaran yang berubah setelah snapshot disimpan.
              </Text>
            </View>
          ) : null}

          {error ? (
            <View className="rounded-lg border border-danger bg-danger-soft p-4">
              <Text className="text-body-sm text-danger">{error}</Text>
            </View>
          ) : null}

          <Card className="gap-1">
            <CurrencyInput
              label="Kas awal"
              value={openingCash}
              onChangeText={(value) => {
                setOpeningCash(value);
                setError(null);
              }}
              helper="Default dari kas fisik tutup buku sebelumnya. Bisa diubah."
              testID="close.opening-cash"
            />
          </Card>

          <CloseSummary components={components} expectedCash={expected} />

          <Card className="gap-1">
            <CurrencyInput
              label="Kas fisik aktual"
              value={actualCash}
              onChangeText={(value) => {
                setActualCash(value);
                setError(null);
              }}
              helper="Hitung uang tunai di laci kas."
              testID="close.actual-cash"
            />
          </Card>

          <View
            className={`gap-1 rounded-lg border p-4 ${
              difference === null
                ? 'border-border bg-surface'
                : difference === 0
                  ? 'border-success bg-success-soft'
                  : difference < 0
                    ? 'border-danger bg-danger-soft'
                    : 'border-warning bg-warning-soft'
            }`}
          >
            <Text className="text-caption font-medium text-foreground-muted">Selisih</Text>
            <Text
              className={`text-amount-md font-bold tabular-nums ${
                difference === null
                  ? 'text-foreground'
                  : difference === 0
                    ? 'text-success'
                    : difference < 0
                      ? 'text-danger'
                      : 'text-warning'
              }`}
            >
              {difference === null
                ? 'Isi kas fisik'
                : difference === 0
                  ? 'Pas'
                  : difference < 0
                    ? `Kurang Rp${Math.abs(difference).toLocaleString('id-ID')}`
                    : `Lebih Rp${difference.toLocaleString('id-ID')}`}
            </Text>
            <Text className="text-caption text-foreground-muted">
              Kas seharusnya {expected.toLocaleString('id-ID')} · kas fisik{' '}
              {actual === null ? '-' : actual.toLocaleString('id-ID')}
            </Text>
          </View>

          <Input
            label="Catatan (opsional)"
            value={note}
            onChangeText={setNote}
            maxLength={200}
            multiline
            helper={`${note.length}/200 karakter`}
            testID="close.note"
          />
        </>
      )}

      <DatePickerSheet
        visible={pickerOpen}
        mode="single"
        initialRange={{ from: date, to: date }}
        maxDate={today}
        isDateDisabled={(key) =>
          Boolean(
            close.data?.lastClosedDate &&
              key < close.data.lastClosedDate &&
              !(closeDates.data ?? []).includes(key),
          )
        }
        onClose={() => setPickerOpen(false)}
        onApply={(range) => {
          setPickerOpen(false);
          if (range.from !== date) {
            hydrated.current = null;
            setDate(range.from);
          }
        }}
      />

      <ConfirmDialog
        visible={confirmOpen}
        title="Tutup ulang buku?"
        body="Snapshot tanggal ini akan ditimpa dengan angka terbaru."
        confirmLabel="Tutup Ulang"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          void submit(true);
        }}
      />
    </ScrollScreen>
  );
}
