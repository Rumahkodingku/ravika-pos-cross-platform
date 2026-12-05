import { useState } from 'react';
import { ScrollView } from 'react-native';

import { systemClock } from '@/core/domain/clock';
import type { Clock } from '@/core/domain/clock';
import { nowBusinessDate } from '@/core/domain/date';
import { resolveDateRange, validateDateRange } from '@/core/domain/date-range';
import type { DateRange, DateRangePreset } from '@/core/domain/date-range';
import { Chip } from './chip';
import { DatePickerSheet } from './date-picker-sheet';

type DateRangeChipsProps = {
  preset: DateRangePreset;
  range: DateRange;
  onChange: (preset: DateRangePreset, range: DateRange) => void;
  testPrefix?: string;
  clock?: Clock;
};

const presets: { value: Exclude<DateRangePreset, 'custom'>; label: string }[] = [
  { value: 'today', label: 'Hari ini' },
  { value: '7d', label: '7 hari' },
  { value: 'month', label: 'Bulan ini' },
];

export function DateRangeChips({
  preset,
  range,
  onChange,
  testPrefix = 'report.range',
  clock = systemClock,
}: DateRangeChipsProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const today = nowBusinessDate(clock);

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        {presets.map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            selected={preset === item.value}
            testID={`${testPrefix}.${item.value}`}
            onPress={() => onChange(item.value, resolveDateRange(item.value, clock))}
          />
        ))}
        <Chip
          label={preset === 'custom' ? `${range.from} - ${range.to}` : 'Custom'}
          selected={preset === 'custom'}
          testID={`${testPrefix}.custom`}
          onPress={() => setPickerOpen(true)}
        />
      </ScrollView>

      <DatePickerSheet
        visible={pickerOpen}
        mode="range"
        initialRange={range}
        maxDate={today}
        onClose={() => setPickerOpen(false)}
        onApply={(next) => {
          if (!validateDateRange(next, today)) return;
          setPickerOpen(false);
          onChange('custom', next);
        }}
      />
    </>
  );
}
