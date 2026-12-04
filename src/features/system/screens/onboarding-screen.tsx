import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Redirect } from 'expo-router';

import { AppError, ValidationError } from '@/core/domain/errors';
import { useBootstrap, useCompleteOnboarding, useSaveOnboardingStep } from '../hooks/use-settings';
import { businessTypes } from '../services/onboarding.service';
import { useSessionStore } from '@/stores/session-store';
import { Button } from '@/ui/components/button';
import { Header } from '@/ui/components/header';
import { Input } from '@/ui/components/input';
import { ScrollScreen } from '@/ui/components/scroll-screen';
import { Select } from '@/ui/components/select';
import { SwitchRow } from '@/ui/components/switch-row';

const businessOptions = [
  { value: 'retail', label: 'Retail / toko' },
  { value: 'warung_kelontong', label: 'Warung / kelontong' },
  { value: 'fnb', label: 'Makanan & minuman' },
  { value: 'jasa', label: 'Jasa' },
  { value: 'grosir', label: 'Grosir' },
  { value: 'lainnya', label: 'Lainnya' },
];

export function OnboardingScreen() {
  const onboardingCompleted = useSessionStore((state) => state.onboardingCompleted);
  const bootstrap = useBootstrap();
  const saveStep = useSaveOnboardingStep();
  const complete = useCompleteOnboarding();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [businessType, setBusinessType] = useState<string | null>(null);
  const [pinEnabled, setPinEnabled] = useState(false);
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const hydrated = useRef(false);

  useEffect(() => {
    if (!bootstrap.data || hydrated.current) return;
    hydrated.current = true;
    setStep(bootstrap.data.onboardingStep);
    setName(bootstrap.data.profileName ?? '');
    setBusinessType(bootstrap.data.profileBusinessType ?? null);
  }, [bootstrap.data]);

  const next = async () => {
    setError(null);
    const trimmed = name.trim();

    if (step === 1) {
      if (trimmed.length === 0) return setError('Nama usaha wajib diisi.');
      if (trimmed.length > 100) return setError('Nama maksimal 100 karakter.');
      try {
        await saveStep.mutateAsync({ step: 2, draft: { name: trimmed } });
        setStep(2);
      } catch {
        setError('Langkah gagal disimpan. Coba lagi.');
      }
      return;
    }

    if (step === 2) {
      if (!businessType) return setError('Pilih jenis usaha.');
      try {
        await saveStep.mutateAsync({
          step: 3,
          draft: { businessType: businessType as (typeof businessTypes)[number] },
        });
        setStep(3);
      } catch {
        setError('Langkah gagal disimpan. Coba lagi.');
      }
    }
  };

  const finish = async (withPin: boolean) => {
    setError(null);
    if (withPin) {
      if (!/^\d{4,6}$/.test(pin)) return setError('PIN harus 4–6 digit angka.');
      if (pin !== pinConfirm) return setError('Konfirmasi PIN tidak sama.');
    }

    try {
      await complete.mutateAsync({
        name: name.trim(),
        businessType: businessType as (typeof businessTypes)[number],
        pin: withPin ? pin : null,
      });
    } catch (caught) {
      setError(
        caught instanceof ValidationError
          ? Object.values(caught.details)[0] ?? caught.userMessage
          : caught instanceof AppError
            ? caught.userMessage
            : 'Data gagal disimpan.',
      );
    }
  };

  if (onboardingCompleted) return <Redirect href="/" />;

  if (!bootstrap.data) {
    return (
      <ScrollScreen header={<Header title="Atur Usaha" />}>
        <Text className="text-body text-foreground-muted">Memuat pengaturan...</Text>
      </ScrollScreen>
    );
  }

  return (
    <ScrollScreen
      header={<Header title="Atur Usaha" />}
      footer={
        <View className="gap-2">
          {step === 1 ? (
            <Button testID="onboarding.next.button" onPress={() => void next()} loading={saveStep.isPending}>
              Lanjut
            </Button>
          ) : null}
          {step === 2 ? (
            <View className="flex-row gap-2">
              <Button variant="secondary" className="flex-1" onPress={() => setStep(1)}>
                Kembali
              </Button>
              <Button
                testID="onboarding.next.button"
                className="flex-1"
                onPress={() => void next()}
                loading={saveStep.isPending}
              >
                Lanjut
              </Button>
            </View>
          ) : null}
          {step === 3 ? (
            <View className="gap-2">
              <Button
                testID="onboarding.finish.button"
                onPress={() => void finish(pinEnabled)}
                loading={complete.isPending}
              >
                Selesai
              </Button>
              <Button
                testID="onboarding.skip.button"
                variant="ghost"
                onPress={() => void finish(false)}
                loading={complete.isPending}
              >
                Lewati PIN
              </Button>
              <Button variant="secondary" onPress={() => setStep(2)}>
                Kembali
              </Button>
            </View>
          ) : null}
        </View>
      }
    >
      <Text className="text-caption font-semibold uppercase tracking-wider text-foreground-muted">
        Langkah {step} dari 3
      </Text>

      {step === 1 ? (
        <View className="gap-4">
          <Text className="text-h2 font-semibold text-foreground">Nama usaha</Text>
          <Text className="text-body-sm text-foreground-muted">
            Nama ini tampil di Beranda dan struk nanti.
          </Text>
          <Input
            label="Nama usaha"
            testID="onboarding.name.input"
            value={name}
            onChangeText={setName}
            placeholder="Contoh: Toko RAVIKA"
            autoFocus
            maxLength={100}
            error={error ?? undefined}
          />
        </View>
      ) : null}

      {step === 2 ? (
        <View className="gap-4">
          <Text className="text-h2 font-semibold text-foreground">Jenis usaha</Text>
          <Text className="text-body-sm text-foreground-muted">
            Pilih yang paling dekat. Bisa diubah nanti di profil.
          </Text>
          <Select
            label="Jenis usaha"
            testID="onboarding.business-type.select"
            value={businessType}
            options={businessOptions}
            onChange={setBusinessType}
            placeholder="Pilih jenis usaha"
            error={error ?? undefined}
          />
        </View>
      ) : null}

      {step === 3 ? (
        <View className="gap-4">
          <Text className="text-h2 font-semibold text-foreground">PIN opsional</Text>
          <Text className="text-body-sm text-foreground-muted">
            PIN mengunci aplikasi saat dibuka atau setelah 5 menit di latar belakang.
          </Text>
          <SwitchRow
            label="Aktifkan PIN"
            description="4–6 digit angka"
            value={pinEnabled}
            onValueChange={(value) => {
              setPinEnabled(value);
              setError(null);
            }}
            testID="onboarding.pin.toggle"
          />
          {pinEnabled ? (
            <>
              <Input
                label="PIN"
                testID="onboarding.pin.input"
                value={pin}
                onChangeText={(value) => setPin(value.replace(/\D/g, '').slice(0, 6))}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={6}
              />
              <Input
                label="Konfirmasi PIN"
                testID="onboarding.pin-confirm.input"
                value={pinConfirm}
                onChangeText={(value) => setPinConfirm(value.replace(/\D/g, '').slice(0, 6))}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={6}
                error={error ?? undefined}
              />
            </>
          ) : error ? (
            <Text className="text-caption text-danger">{error}</Text>
          ) : null}
        </View>
      ) : null}
    </ScrollScreen>
  );
}
