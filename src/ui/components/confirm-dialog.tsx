import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { cn } from '@/core/utils/cn';

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  requireText?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel = 'Ya',
  cancelLabel = 'Batal',
  destructive = false,
  requireText,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [text, setText] = useState('');
  const [textColor, muted, border] = useCSSVariable([
    '--color-foreground',
    '--color-foreground-muted',
    '--color-border',
  ]) as (string | undefined)[];
  const canConfirm = !requireText || text === requireText;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => { setText(''); onCancel(); }}>
      <KeyboardAvoidingView
        className="flex-1 bg-overlay"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View className="flex-1 justify-center px-6">
        <View className="rounded-xl bg-surface p-5">
          <Text className="text-h3 font-semibold text-foreground">{title}</Text>
          <Text className="mt-2 text-body-sm text-foreground-secondary">{body}</Text>
          {requireText ? (
            <View className="mt-4 gap-1.5">
              <Text className="text-body-sm text-foreground-secondary">
                Ketik <Text className="font-semibold text-foreground">{requireText}</Text> untuk konfirmasi.
              </Text>
              <TextInput
                testID="confirm.require-text"
                accessibilityLabel={`Ketik ${requireText}`}
                value={text}
                onChangeText={setText}
                autoCapitalize="characters"
                className="h-12 rounded-md border-2 border-border bg-surface px-3 text-body text-foreground"
                style={{ color: textColor, borderColor: border }}
                placeholder={requireText}
                placeholderTextColor={muted}
              />
            </View>
          ) : null}
          <View className="mt-5 flex-row justify-end gap-2">
            <Pressable
              testID="confirm.cancel"
              accessibilityRole="button"
              onPress={() => {
                setText('');
                onCancel();
              }}
              className="h-12 items-center justify-center rounded-md px-4"
            >
              <Text className="text-body font-semibold text-foreground-secondary">{cancelLabel}</Text>
            </Pressable>
            <Pressable
              testID="confirm.confirm"
              accessibilityRole="button"
              accessibilityState={{ disabled: !canConfirm }}
              disabled={!canConfirm}
              onPress={() => {
                setText('');
                onConfirm();
              }}
              className={cn(
                'h-12 items-center justify-center rounded-md px-4',
                destructive ? 'bg-danger-strong' : 'bg-primary',
                !canConfirm && 'opacity-50',
              )}
            >
              <Text className={cn('text-body font-semibold', destructive ? 'text-on-danger' : 'text-on-primary')}>
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
