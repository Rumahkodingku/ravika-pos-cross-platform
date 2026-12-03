import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { AuthError } from '@/core/domain/errors';
import { useBusinessProfile, useResetData } from '../hooks/use-settings';
import { useDatabase } from '@/providers/database-provider';
import { getPinLockState } from '../services/pin.service';
import { useVerifyPin } from '../hooks/use-pin';
import { PinKeypad } from '../components/pin-keypad';
import { BrandLockup } from '@/ui/components/brand-lockup';
import { ConfirmDialog } from '@/ui/components/confirm-dialog';
import { Screen } from '@/ui/components/screen';

export function PinLockScreen() {
  const profile = useBusinessProfile();
  const verify = useVerifyPin();
  const reset = useResetData();
  const { db } = useDatabase();
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(() =>
    db ? getPinLockState(db, new Date()).retryAfterSeconds : 0,
  );
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const submit = async (pin: string) => {
    setError(null);
    try {
      await verify.mutateAsync(pin);
    } catch (caught) {
      if (caught instanceof AuthError) {
        setError(caught.userMessage);
        if (caught.retryAfterSeconds) setCountdown(caught.retryAfterSeconds);
      } else {
        setError('PIN gagal diverifikasi.');
      }
    }
  };

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView contentContainerClassName="flex-grow items-center justify-center gap-6 px-6 py-8">
        <BrandLockup height={36} />
        <View className="items-center gap-1">
          <Text className="text-h2 font-semibold text-foreground">Masukkan PIN</Text>
          <Text className="text-body-sm text-foreground-muted">
            {profile.data?.name ?? 'RAVIKA POS'}
          </Text>
        </View>

        <PinKeypad
          onSubmit={(pin) => void submit(pin)}
          onForgot={() => setForgotOpen(true)}
          error={error ?? undefined}
          countdown={countdown}
          loading={verify.isPending}
        />
      </ScrollView>

      <ConfirmDialog
        visible={forgotOpen}
        title="Lupa PIN?"
        body="Satu-satunya cara adalah menghapus semua data di perangkat ini. Tindakan ini tidak bisa dibatalkan."
        confirmLabel="Hapus semua data"
        destructive
        requireText="HAPUS"
        onCancel={() => setForgotOpen(false)}
        onConfirm={() => {
          setForgotOpen(false);
          void reset.mutateAsync();
        }}
      />
    </Screen>
  );
}
