import { Pressable, TextInput, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { Search, X } from 'lucide-react-native';

import { cn } from '@/core/utils/cn';

type SearchInputProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  testID?: string;
  className?: string;
};

export function SearchInput({
  value,
  onChangeText,
  placeholder = 'Cari',
  testID,
  className,
}: SearchInputProps) {
  const [muted, text, icon] = useCSSVariable([
    '--color-foreground-muted',
    '--color-foreground',
    '--color-foreground-secondary',
  ]) as (string | undefined)[];

  return (
    <View
      className={cn(
        'h-11 flex-row items-center gap-2 rounded-md border border-border bg-surface px-3',
        className,
      )}
    >
      <Search size={20} strokeWidth={2} color={icon} />
      <TextInput
        accessibilityLabel={placeholder}
        className="flex-1 text-body text-foreground"
        style={{ color: text, minHeight: 44 }}
        placeholder={placeholder}
        placeholderTextColor={muted}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
        testID={testID}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hapus pencarian"
          onPress={() => onChangeText('')}
          hitSlop={8}
          className="h-11 w-11 items-center justify-center"
        >
          <X size={20} strokeWidth={2} color={icon} />
        </Pressable>
      ) : null}
    </View>
  );
}
