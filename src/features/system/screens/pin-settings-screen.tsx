import { useState } from 'react';
import { Text, View } from 'react-native';

import { AuthError, ValidationError } from '@/core/domain/errors';
import { useSessionStore } from '@/stores/session-store';
import { useToast } from '@/providers/toast-provider';
import { useChangePin, useDisablePin, useEnablePin } from '../hooks/use-pin';
import { Button } from '@/ui/components/button';
import { Card } from '@/ui/components/card';
import { Header } from '@/ui/components/header';
import { Input } from '@/ui/components/input';
import { ScrollScreen } from '@/ui/components/scroll-screen';

function onlyDigits(value: string) {
  return value.replace(/\D/g, '').slice(0, 6);
}

export function PinSettingsScreen() {
  const pinEnabled = useSessionStore((state) => state.pinEnabled);
  const toast = useToast();

  return (
    <ScrollScreen header={<Header title="PIN" showBack />}>
      {pinEnabled ? (
        <EnabledPinForm
          onChangeSuccess={() => toast('PIN berhasil diubah.', 'success')}
          onDisableSuccess={() => toast('PIN dinonaktifkan.', 'success')}
        />
      ) : (
        <EnablePinForm onSuccess={() => toast('PIN aktif.', 'success')} />
      )}
    </ScrollScreen>
  );
}

function errorMessage(caught: unknown) {
  if (caught instanceof AuthError || caught instanceof ValidationError) return caught.userMessage;
  return 'PIN gagal disimpan.';
}

function EnablePinForm({ onSuccess }: { onSuccess: () => void }) {
  const enable = useEnablePin();
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (!/^\d{4,6}$/.test(pin)) return setError('PIN harus 4–6 digit angka.');
    if (pin !== confirm) return setError('Konfirmasi PIN tidak sama.');

    try {
      await enable.mutateAsync(pin);
      setPin('');
      setConfirm('');
      onSuccess();
    } catch (caught) {
      setError(errorMessage(caught));
    }
  };

  return (
    <View className="gap-4">
      <Card className="gap-1">
        <Text className="text-body font-semibold text-foreground">PIN belum aktif</Text>
        <Text className="text-body-sm text-foreground-muted">
          PIN mengunci aplikasi saat cold start dan setelah 5 menit di latar belakang.
        </Text>
      </Card>
      <Input
        label="PIN baru"
        value={pin}
        onChangeText={(value) => setPin(onlyDigits(value))}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
        helper="4–6 digit angka."
      />
      <Input
        label="Konfirmasi PIN"
        value={confirm}
        onChangeText={(value) => setConfirm(onlyDigits(value))}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
        error={error ?? undefined}
      />
      <Button onPress={() => void submit()} loading={enable.isPending}>
        Aktifkan PIN
      </Button>
    </View>
  );
}

function EnabledPinForm({
  onChangeSuccess,
  onDisableSuccess,
}: {
  onChangeSuccess: () => void;
  onDisableSuccess: () => void;
}) {
  const change = useChangePin();
  const disable = useDisablePin();
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [disablePin, setDisablePinValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [disableError, setDisableError] = useState<string | null>(null);

  const submitChange = async () => {
    setError(null);
    if (!/^\d{4,6}$/.test(oldPin)) return setError('PIN lama harus 4–6 digit.');
    if (!/^\d{4,6}$/.test(newPin)) return setError('PIN baru harus 4–6 digit.');
    if (newPin !== confirm) return setError('Konfirmasi PIN baru tidak sama.');

    try {
      await change.mutateAsync({ oldPin, newPin });
      setOldPin('');
      setNewPin('');
      setConfirm('');
      onChangeSuccess();
    } catch (caught) {
      setError(errorMessage(caught));
    }
  };

  const submitDisable = async () => {
    setDisableError(null);
    try {
      await disable.mutateAsync(disablePin);
      setDisablePinValue('');
      onDisableSuccess();
    } catch (caught) {
      setDisableError(errorMessage(caught));
    }
  };

  return (
    <View className="gap-6">
      <Card className="gap-1">
        <Text className="text-body font-semibold text-foreground">PIN aktif</Text>
        <Text className="text-body-sm text-foreground-muted">
          Aplikasi terkunci saat cold start dan setelah 5 menit di latar belakang.
        </Text>
      </Card>

      <View className="gap-3">
        <Text className="text-h3 font-semibold text-foreground">Ubah PIN</Text>
        <Input
          label="PIN lama"
          value={oldPin}
          onChangeText={(value) => setOldPin(onlyDigits(value))}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={6}
        />
        <Input
          label="PIN baru"
          value={newPin}
          onChangeText={(value) => setNewPin(onlyDigits(value))}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={6}
        />
        <Input
          label="Konfirmasi PIN baru"
          value={confirm}
          onChangeText={(value) => setConfirm(onlyDigits(value))}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={6}
          error={error ?? undefined}
        />
        <Button onPress={() => void submitChange()} loading={change.isPending}>
          Simpan PIN Baru
        </Button>
      </View>

      <View className="gap-3 border-t border-border pt-6">
        <Text className="text-h3 font-semibold text-foreground">Nonaktifkan PIN</Text>
        <Text className="text-body-sm text-foreground-muted">
          Masukkan PIN lama untuk mematikan kunci aplikasi.
        </Text>
        <Input
          label="PIN lama"
          value={disablePin}
          onChangeText={(value) => setDisablePinValue(onlyDigits(value))}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={6}
          error={disableError ?? undefined}
        />
        <Button variant="danger" onPress={() => void submitDisable()} loading={disable.isPending}>
          Nonaktifkan PIN
        </Button>
      </View>
    </View>
  );
}
