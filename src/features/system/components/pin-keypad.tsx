import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { Delete } from 'lucide-react-native';

import { cn } from '@/core/utils/cn';
import { Button } from '@/ui/components/button';

type PinKeypadProps = {
  onSubmit: (pin: string) => void;
  onForgot?: () => void;
  error?: string;
  countdown?: number;
  loading?: boolean;
};

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'backspace'];

export function PinKeypad({ onSubmit, onForgot, error, countdown = 0, loading = false }: PinKeypadProps) {
  const [digits, setDigits] = useState('');
  const [text, primary] = useCSSVariable([
    '--color-foreground',
    '--color-primary',
  ]) as (string | undefined)[];
  const disabled = countdown > 0 || loading;

  const press = (key: string) => {
    if (disabled) return;
    if (key === 'backspace') {
      setDigits((value) => value.slice(0, -1));
      return;
    }
    if (digits.length < 6) setDigits((value) => value + key);
  };

  return (
    <View className="w-full items-center gap-6">
      <View className="flex-row gap-3" accessibilityLabel={`${digits.length} digit dimasukkan`}>
        {Array.from({ length: 6 }).map((_, index) => (
          <View
            key={index}
            className={cn(
              'h-4 w-4 rounded-full border-2',
              index < digits.length ? 'border-primary bg-primary' : 'border-border-strong bg-surface',
            )}
          />
        ))}
      </View>

      {countdown > 0 ? (
        <Text className="text-body-sm text-danger" testID="pin.lock.countdown">
          Coba lagi dalam {countdown} detik
        </Text>
      ) : error ? (
        <Text className="text-body-sm text-danger">{error}</Text>
      ) : (
        <Text className="text-body-sm text-foreground-muted">Masukkan PIN 4–6 digit</Text>
      )}

      <View className="w-full max-w-xs flex-row flex-wrap justify-center">
        {keys.map((key, index) =>
          key === '' ? (
            <View key={`empty-${index}`} className="h-16 w-1/3" />
          ) : (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={key === 'backspace' ? 'Hapus digit' : key}
              accessibilityState={{ disabled }}
              disabled={disabled}
              onPress={() => press(key)}
              testID={key === 'backspace' ? 'pin.backspace' : `pin.keypad.${key}`}
              className="h-16 w-1/3 items-center justify-center p-1"
            >
              <View
                className={cn(
                  'h-14 w-14 items-center justify-center rounded-full',
                  disabled ? 'opacity-40' : 'bg-surface-muted',
                )}
              >
                {key === 'backspace' ? (
                  <Delete size={24} strokeWidth={2} color={text} />
                ) : (
                  <Text className="text-h1 font-semibold text-foreground" style={{ color: text }}>
                    {key}
                  </Text>
                )}
              </View>
            </Pressable>
          ),
        )}
      </View>

      <Button
        testID="pin.submit"
        className="w-full max-w-xs"
        disabled={digits.length < 4 || disabled}
        loading={loading}
        onPress={() => {
          const pin = digits;
          setDigits('');
          onSubmit(pin);
        }}
      >
        Buka
      </Button>

      {onForgot ? (
        <Pressable
          accessibilityRole="button"
          onPress={onForgot}
          testID="pin.forgot"
          className="min-h-11 justify-center px-4"
        >
          <Text className="text-body-sm font-medium" style={{ color: primary }}>
            Lupa PIN?
          </Text>
        </Pressable>
      ) : null}

    </View>
  );
}
