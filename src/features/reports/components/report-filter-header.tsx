import { View } from 'react-native';

import type { DateRange, DateRangePreset } from '@/core/domain/date-range';
import { DateRangeChips } from '@/ui/components/date-range-chips';

type ReportFilterHeaderProps = {
  preset: DateRangePreset;
  range: DateRange;
  onChange: (preset: DateRangePreset, range: DateRange) => void;
  children?: React.ReactNode;
};

export function ReportFilterHeader({ preset, range, onChange, children }: ReportFilterHeaderProps) {
  return (
    <View className="gap-4">
      <DateRangeChips preset={preset} range={range} onChange={onChange} />
      {children}
    </View>
  );
}
