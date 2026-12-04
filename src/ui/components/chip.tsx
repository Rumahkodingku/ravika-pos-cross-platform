import { Pressable, Text, View } from 'react-native';

import { cn } from '@/core/utils/cn';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  testID?: string;
};

export function Chip({ label, selected = false, onPress, testID }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      testID={testID}
      className="min-h-11 justify-center"
    >
      <View
        className={cn(
          'h-9 justify-center rounded-full border px-3',
          selected ? 'border-primary bg-primary' : 'border-border bg-surface',
        )}
      >
        <Text className={cn('text-body-sm font-medium', selected ? 'text-on-primary' : 'text-foreground')}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
