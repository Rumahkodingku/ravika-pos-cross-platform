import { useMemo, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import type { DateRange } from '@/core/domain/date-range';
import { cn } from '@/core/utils/cn';
import { Button } from './button';

type DatePickerSheetProps = {
  visible: boolean;
  mode: 'single' | 'range';
  initialRange: DateRange;
  maxDate: string;
  isDateDisabled?: (date: string) => boolean;
  title?: string;
  onClose: () => void;
  onApply: (range: DateRange) => void;
};

const weekDays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function toKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

function fromKey(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year!, month! - 1, day!);
}

export function DatePickerSheet(props: DatePickerSheetProps) {
  if (!props.visible) return null;
  return <DatePickerContent {...props} />;
}

function DatePickerContent({
  mode,
  initialRange,
  maxDate,
  isDateDisabled,
  title = 'Pilih tanggal',
  onClose,
  onApply,
}: DatePickerSheetProps) {
  const insets = useSafeAreaInsets();
  const [month, setMonth] = useState(() => startOfMonth(fromKey(initialRange.from)));
  const [from, setFrom] = useState<string | null>(initialRange.from);
  const [to, setTo] = useState<string | null>(
    mode === 'single' ? initialRange.from : initialRange.to,
  );

  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
        end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
      }),
    [month],
  );

  const [text, muted, primary, onPrimary, soft] = useCSSVariable([
    '--color-foreground',
    '--color-foreground-muted',
    '--color-primary',
    '--color-on-primary',
    '--color-primary-soft',
  ]) as (string | undefined)[];

  const nextMonthDisabled = toKey(startOfMonth(addMonths(month, 1))) > maxDate;
  const todayKey = toKey(new Date());

  const pick = (key: string) => {
    if (mode === 'single') {
      setFrom(key);
      setTo(key);
      return;
    }
    if (!from || (from && to)) {
      setFrom(key);
      setTo(null);
      return;
    }
    if (key < from) {
      setFrom(key);
      setTo(null);
      return;
    }
    setTo(key);
  };

  const canApply = Boolean(from && to);

  return (
    <Modal visible transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-overlay">
        <Pressable className="flex-1" accessibilityLabel="Tutup kalender" onPress={onClose} />
        <View
          className="rounded-t-xl bg-surface px-4 pt-3"
          style={{ paddingBottom: insets.bottom + 16 }}
        >
          <View className="mb-3 items-center">
            <View className="h-1 w-8 rounded-full bg-border" />
          </View>

          <View className="mb-3 flex-row items-center justify-between gap-2">
            <Text className="flex-1 text-h3 font-semibold text-foreground">{title}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bulan sebelumnya"
              testID="date-picker.prev"
              onPress={() => setMonth((value) => subMonths(value, 1))}
              className="h-11 w-11 items-center justify-center"
            >
              <ChevronLeft size={24} strokeWidth={2} color={text} />
            </Pressable>
            <Text className="min-w-32 text-center text-body font-semibold text-foreground">
              {format(month, 'MMMM yyyy', { locale: localeId })}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bulan berikutnya"
              testID="date-picker.next"
              disabled={nextMonthDisabled}
              onPress={() => setMonth((value) => addMonths(value, 1))}
              className={cn(
                'h-11 w-11 items-center justify-center',
                nextMonthDisabled && 'opacity-30',
              )}
            >
              <ChevronRight size={24} strokeWidth={2} color={text} />
            </Pressable>
          </View>

          <View className="mb-5 flex-row">
            {weekDays.map((day) => (
              <Text
                key={day}
                className="flex-1 text-center text-caption font-medium text-foreground-muted"
              >
                {day}
              </Text>
            ))}
          </View>

          <View className="mb-4 flex-row flex-wrap">
            {days.map((day) => {
              const key = toKey(day);
              const outside = !isSameMonth(day, month);
              const disabled = outside || key > maxDate || Boolean(isDateDisabled?.(key));
              const selected = key === from || key === to;
              const inRange = Boolean(from && to && key > from && key < to);
              const isToday = key === todayKey;

              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={format(day, 'd MMMM yyyy', { locale: localeId })}
                  accessibilityState={{ selected, disabled }}
                  disabled={disabled}
                  testID={`date-picker.day.${key}`}
                  onPress={() => pick(key)}
                  className="w-[14.2857%] items-center py-1"
                >
                  <View
                    className={cn(
                      'h-11 w-11 items-center justify-center rounded-full',
                      inRange && 'bg-primary-soft',
                      isToday && !selected && 'border border-primary',
                      selected && 'bg-primary',
                    )}
                    style={
                      inRange
                        ? { backgroundColor: soft }
                        : selected
                          ? { backgroundColor: primary }
                          : undefined
                    }
                  >
                    <Text
                      className={cn(
                        'text-body tabular-nums',
                        outside || disabled ? 'text-foreground-disabled' : 'text-foreground',
                        selected && 'font-semibold text-on-primary',
                      )}
                      style={
                        selected ? { color: onPrimary } : outside ? { color: muted } : undefined
                      }
                    >
                      {format(day, 'd')}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View className="mb-3 flex-row items-center justify-between gap-2 rounded-md bg-surface-muted px-3 py-2">
            <Text className="text-caption text-foreground-muted">Dipilih</Text>
            <Text className="text-body-sm font-medium tabular-nums text-foreground">
              {from ? (to && to !== from ? `${from} s/d ${to}` : from) : 'Belum dipilih'}
            </Text>
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Button variant="secondary" testID="date-picker.cancel" onPress={onClose}>
                Batal
              </Button>
            </View>
            <View className="flex-1">
              <Button
                testID="date-picker.apply"
                disabled={!canApply}
                onPress={() => {
                  if (!from || !to) return;
                  onApply({ from, to });
                }}
              >
                Terapkan
              </Button>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
