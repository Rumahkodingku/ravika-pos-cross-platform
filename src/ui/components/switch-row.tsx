import { Switch, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';

type SwitchRowProps = {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  testID?: string;
};

export function SwitchRow({
  label,
  description,
  value,
  onValueChange,
  disabled = false,
  testID,
}: SwitchRowProps) {
  const [primary, track, thumb] = useCSSVariable([
    '--color-primary',
    '--color-border',
    '--color-surface',
  ]) as (string | undefined)[];

  return (
    <View className="min-h-12 flex-row items-center justify-between gap-4 py-2">
      <View className="flex-1">
        <Text className="text-body text-foreground">{label}</Text>
        {description ? (
          <Text className="text-caption text-foreground-muted">{description}</Text>
        ) : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        testID={testID}
        trackColor={{ false: track, true: primary }}
        thumbColor={thumb}
      />
    </View>
  );
}
