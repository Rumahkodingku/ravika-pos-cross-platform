import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { Check, ChevronDown, X } from 'lucide-react-native';

type SelectOption = { value: string; label: string };

type SelectProps = {
  label: string;
  value: string | null;
  options: SelectOption[];
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  testID?: string;
};

export function Select({
  label,
  value,
  options,
  onChange,
  error,
  placeholder = 'Pilih',
  testID,
}: SelectProps) {
  const [visible, setVisible] = useState(false);
  const insets = useSafeAreaInsets();
  const [text, muted, primary, chevron] = useCSSVariable([
    '--color-foreground',
    '--color-foreground-muted',
    '--color-primary',
    '--color-foreground-secondary',
  ]) as (string | undefined)[];
  const selected = options.find((option) => option.value === value);

  return (
    <View className="gap-1.5">
      <Text className="text-body-sm font-medium text-foreground">{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        onPress={() => setVisible(true)}
        testID={testID}
        className="h-12 flex-row items-center justify-between rounded-md border-2 border-border bg-surface px-3"
      >
        <Text
          className="text-body text-foreground"
          style={{ color: selected ? text : muted }}
          numberOfLines={1}
        >
          {selected?.label ?? placeholder}
        </Text>
        <ChevronDown size={20} strokeWidth={2} color={chevron} />
      </Pressable>
      {error ? <Text className="text-caption text-danger">{error}</Text> : null}

      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
        <Pressable
          className="flex-1 bg-overlay"
          onPress={() => setVisible(false)}
          accessibilityLabel="Tutup pilihan"
        />
        <View
          className="rounded-t-xl bg-surface px-4 pt-4"
          style={{ paddingBottom: insets.bottom + 16 }}
        >
          <View className="mb-2 flex-row items-center justify-between">
            <Text className="text-h3 font-semibold text-foreground">{label}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              onPress={() => setVisible(false)}
              className="h-11 w-11 items-center justify-center"
            >
              <X size={24} strokeWidth={2} color={text} />
            </Pressable>
          </View>
          <ScrollView style={{ maxHeight: 360 }}>
            {options.map((option) => (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityState={{ selected: option.value === value }}
                onPress={() => {
                  onChange(option.value);
                  setVisible(false);
                }}
                className="min-h-12 flex-row items-center justify-between border-b border-border py-2"
              >
                <Text className="text-body text-foreground">{option.label}</Text>
                {option.value === value ? <Check size={20} strokeWidth={2} color={primary} /> : null}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
