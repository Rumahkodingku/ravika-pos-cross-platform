import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CalendarDays, CreditCard, Trash2, Wallet } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { systemClock } from '@/core/domain/clock';
import { formatBusinessDateID, nowBusinessDate } from '@/core/domain/date';
import { AppError } from '@/core/domain/errors';
import { parseIDRInput } from '@/core/domain/money';
import { useExpenseCategories } from '../hooks/use-expense-categories';
import { useCloseExists, useDailyClose } from '../hooks/use-daily-close';
import {
  useCreateExpense,
  useDeleteExpense,
  useExpense,
  useUpdateExpense,
} from '../hooks/use-expenses';
import type { ExpensePaymentMethod } from '../types';
import { Button } from '@/ui/components/button';
import { ConfirmDialog } from '@/ui/components/confirm-dialog';
import { CurrencyInput } from '@/ui/components/currency-input';
import { DatePickerSheet } from '@/ui/components/date-picker-sheet';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Input } from '@/ui/components/input';
import { ScrollScreen } from '@/ui/components/scroll-screen';
import { Select } from '@/ui/components/select';
import { Skeleton } from '@/ui/components/skeleton';

export function ExpenseFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const expenseId = typeof params.id === 'string' ? params.id : undefined;
  const isEdit = Boolean(expenseId);

  const detail = useExpense(expenseId ?? '');
  const categories = useExpenseCategories();
  const create = useCreateExpense();
  const update = useUpdateExpense();
  const remove = useDeleteExpense();
  const today = nowBusinessDate(systemClock);

  const [businessDate, setBusinessDate] = useState<string>(today);
  const [originalDate, setOriginalDate] = useState<string>(today);
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<ExpensePaymentMethod>('cash');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const hydrated = useRef(false);

  const selectedDateClose = useDailyClose(businessDate);
  const originalDateClose = useCloseExists(originalDate);
  const originalDateClosed = Boolean(originalDateClose.data);
  const dateChangeLocked = isEdit && originalDateClosed;
  const selectedDateClosed = Boolean(selectedDateClose.data?.existing);
  const newDateLocked = isEdit && businessDate !== originalDate && selectedDateClosed;

  useEffect(() => {
    if (!detail.data || hydrated.current) return;
    hydrated.current = true;
    setBusinessDate(detail.data.businessDate);
    setOriginalDate(detail.data.businessDate);
    setCategoryId(detail.data.categoryId);
    setAmount(String(detail.data.amount));
    setPaymentMethod(detail.data.paymentMethod);
    setNote(detail.data.note ?? '');
    setDirty(false);
  }, [detail.data]);

  const selectedCategoryId = categoryId || categories.data?.[0]?.id || '';

  const leave = () => {
    if (dirty) setDiscardOpen(true);
    else router.back();
  };

  const save = async () => {
    setError(null);
    const parsedAmount = parseIDRInput(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Nominal harus lebih dari 0.');
      return;
    }
    if (!selectedCategoryId) {
      setError('Kategori wajib dipilih.');
      return;
    }
    if (newDateLocked) {
      setError('Tanggal sudah tercakup tutup buku dan tidak bisa diubah.');
      return;
    }

    const input = {
      businessDate,
      categoryId: selectedCategoryId,
      amount: parsedAmount,
      paymentMethod,
      note: note.trim() ? note.trim() : null,
    };

    try {
      if (isEdit) {
        await update.mutateAsync({ id: expenseId!, input });
      } else {
        await create.mutateAsync(input);
      }
      router.back();
    } catch (caught) {
      setError(caught instanceof AppError ? caught.userMessage : 'Pengeluaran gagal disimpan.');
    }
  };

  if (isEdit && detail.isLoading) {
    return (
      <ScrollScreen header={<Header title="Ubah Pengeluaran" showBack onBack={leave} />}>
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </ScrollScreen>
    );
  }

  if (isEdit && (detail.isError || !detail.data)) {
    return (
      <ScrollScreen header={<Header title="Ubah Pengeluaran" showBack onBack={leave} />}>
        <ErrorState onRetry={() => void detail.refetch()} />
      </ScrollScreen>
    );
  }

  const categoryOptions = (categories.data ?? []).map((category) => ({
    value: category.id,
    label: category.name,
  }));

  return (
    <ScrollScreen
      header={
        <Header title={isEdit ? 'Ubah Pengeluaran' : 'Pengeluaran Baru'} showBack onBack={leave} />
      }
      footer={
        <View className="gap-2">
          <Button
            testID="expense.form.save"
            loading={create.isPending || update.isPending}
            disabled={newDateLocked}
            onPress={() => void save()}
          >
            Simpan
          </Button>
          {isEdit ? (
            <Button
              variant="danger"
              leftIcon={Trash2}
              testID="expense.form.delete"
              onPress={() => setDeleteOpen(true)}
            >
              Hapus
            </Button>
          ) : null}
        </View>
      }
    >
      {error ? (
        <View className="rounded-lg border border-danger bg-danger-soft p-4">
          <Text className="text-body-sm text-danger">{error}</Text>
        </View>
      ) : null}

      <DateField
        value={businessDate}
        disabled={dateChangeLocked}
        helper={
          dateChangeLocked
            ? 'Tanggal sudah tercakup tutup buku.'
            : newDateLocked
              ? 'Tanggal sudah tercakup tutup buku dan tidak bisa diubah.'
              : 'Tidak boleh tanggal masa depan.'
        }
        error={newDateLocked}
        onPress={() => setPickerOpen(true)}
      />

      <Select
        label="Kategori"
        value={selectedCategoryId || null}
        options={categoryOptions}
        onChange={(value) => {
          setCategoryId(value);
          setDirty(true);
        }}
        testID="expense.form.category"
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/pengaturan/kategori-pengeluaran')}
        className="min-h-11 justify-center"
      >
        <Text className="text-body-sm font-medium text-primary-text">Kelola kategori</Text>
      </Pressable>

      <CurrencyInput
        label="Nominal"
        value={amount}
        onChangeText={(value) => {
          setAmount(value);
          setDirty(true);
        }}
        helper="Nominal harus lebih dari 0."
        testID="expense.form.amount"
      />

      <View className="gap-1.5">
        <Text className="text-body-sm font-medium text-foreground">Metode</Text>
        <View className="flex-row gap-3">
          <MethodCard
            label="Tunai"
            description="Mengurangi kas"
            icon={Wallet}
            selected={paymentMethod === 'cash'}
            testID="expense.form.method.cash"
            onPress={() => {
              setPaymentMethod('cash');
              setDirty(true);
            }}
          />
          <MethodCard
            label="Non-tunai"
            description="Tidak mengurangi kas tunai"
            icon={CreditCard}
            selected={paymentMethod === 'non_cash'}
            testID="expense.form.method.non_cash"
            onPress={() => {
              setPaymentMethod('non_cash');
              setDirty(true);
            }}
          />
        </View>
      </View>

      <Input
        label="Catatan (opsional)"
        value={note}
        onChangeText={(value) => {
          setNote(value);
          setDirty(true);
        }}
        maxLength={200}
        multiline
        helper={`${note.length}/200 karakter`}
        testID="expense.form.note"
      />

      <DatePickerSheet
        visible={pickerOpen}
        mode="single"
        initialRange={{ from: businessDate, to: businessDate }}
        maxDate={today}
        onClose={() => setPickerOpen(false)}
        onApply={(range) => {
          setPickerOpen(false);
          if (range.from !== businessDate) {
            setBusinessDate(range.from);
            setDirty(true);
          }
        }}
      />

      <ConfirmDialog
        visible={deleteOpen}
        title="Hapus pengeluaran?"
        body="Pengeluaran akan disembunyikan dari daftar dan laporan. Kas akan dihitung ulang."
        confirmLabel="Hapus"
        destructive
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false);
          void (async () => {
            try {
              await remove.mutateAsync(expenseId!);
              router.back();
            } catch (caught) {
              setError(
                caught instanceof AppError ? caught.userMessage : 'Pengeluaran gagal dihapus.',
              );
            }
          })();
        }}
      />

      <ConfirmDialog
        visible={discardOpen}
        title="Buang perubahan?"
        body="Perubahan yang belum disimpan akan hilang."
        confirmLabel="Buang"
        destructive
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          setDiscardOpen(false);
          router.back();
        }}
      />
    </ScrollScreen>
  );
}

function DateField({
  value,
  disabled,
  helper,
  error,
  onPress,
}: {
  value: string;
  disabled: boolean;
  helper: string;
  error: boolean;
  onPress: () => void;
}) {
  const muted = useCSSVariable('--color-foreground-muted') as string | undefined;

  return (
    <View className="gap-1.5">
      <Text className="text-body-sm font-medium text-foreground">Tanggal</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Tanggal ${formatBusinessDateID(value)}`}
        accessibilityState={{ disabled }}
        testID="expense.form.date"
        disabled={disabled}
        onPress={onPress}
        className={`h-12 flex-row items-center justify-between gap-2 rounded-md border-2 bg-surface px-3 ${
          error ? 'border-danger' : 'border-border'
        } ${disabled ? 'opacity-50' : ''}`}
      >
        <Text className="text-body text-foreground">{formatBusinessDateID(value)}</Text>
        <CalendarDays size={20} strokeWidth={2} color={muted} />
      </Pressable>
      <Text className={`text-caption ${error ? 'text-danger' : 'text-foreground-muted'}`}>
        {helper}
      </Text>
    </View>
  );
}

function MethodCard({
  label,
  description,
  icon: Icon,
  selected,
  testID,
  onPress,
}: {
  label: string;
  description: string;
  icon: typeof Wallet;
  selected: boolean;
  testID: string;
  onPress: () => void;
}) {
  const primary = useCSSVariable('--color-primary') as string | undefined;
  const muted = useCSSVariable('--color-foreground-muted') as string | undefined;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      className={`min-h-20 flex-1 gap-2 rounded-lg border-2 p-3 ${
        selected ? 'border-primary bg-primary-soft' : 'border-border bg-surface'
      }`}
    >
      <Icon size={20} strokeWidth={2} color={selected ? primary : muted} />
      <Text className="text-body-sm font-semibold text-foreground">{label}</Text>
      <Text className="text-caption text-foreground-muted">{description}</Text>
    </Pressable>
  );
}
