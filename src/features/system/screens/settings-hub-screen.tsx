import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { History, Info, KeyRound, RotateCcw, ShieldAlert, UserRound, Wallet } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { AuthError } from '@/core/domain/errors';
import { useBusinessProfile, useResetData } from '../hooks/use-settings';
import { useVerifyPin } from '../hooks/use-pin';
import { useSessionStore } from '@/stores/session-store';
import { Button } from '@/ui/components/button';
import { ConfirmDialog } from '@/ui/components/confirm-dialog';
import { Header } from '@/ui/components/header';
import { Input } from '@/ui/components/input';
import { ListItem } from '@/ui/components/list-item';
import { Screen } from '@/ui/components/screen';

export function SettingsHubScreen() {
  const router = useRouter();
  const profile = useBusinessProfile();
  const pinEnabled = useSessionStore((state) => state.pinEnabled);
  const muted = useCSSVariable('--color-foreground-muted') as string | undefined;

  return (
    <Screen edges={['left', 'right']}>
      <Header title="Pengaturan" />
      <View className="mt-4">
        <ListItem
          testID="settings.transactions.row"
          title="Riwayat Transaksi"
          subtitle="Lihat transaksi, struk, dan retur"
          leading={<History size={24} strokeWidth={2} color={muted} />}
          onPress={() => router.push('/transaksi')}
        />
        <ListItem
          testID="settings.profile.row"
          title="Profil Usaha"
          subtitle={profile.data?.name ?? 'Nama, jenis usaha, alamat'}
          leading={<UserRound size={24} strokeWidth={2} color={muted} />}
          onPress={() => router.push('/pengaturan/profil')}
        />
        <ListItem
          testID="settings.expense-category.row"
          title="Kategori Pengeluaran"
          subtitle="Kelola kategori default dan custom"
          leading={<Wallet size={24} strokeWidth={2} color={muted} />}
          onPress={() => router.push('/pengaturan/kategori-pengeluaran')}
        />
        <ListItem
          testID="settings.pin.row"
          title="PIN"
          subtitle={pinEnabled ? 'Aktif' : 'Belum aktif'}
          leading={<KeyRound size={24} strokeWidth={2} color={muted} />}
          onPress={() => router.push('/pengaturan/pin')}
        />
        <ListItem
          testID="settings.about.row"
          title="Tentang"
          subtitle="Versi aplikasi dan database"
          leading={<Info size={24} strokeWidth={2} color={muted} />}
          onPress={() => router.push('/pengaturan/tentang')}
        />
        <ListItem
          title="Backup & Restore"
          subtitle="Tersedia di M4"
          disabled
          leading={<ShieldAlert size={24} strokeWidth={2} color={muted} />}
        />
      </View>

      <View className="mt-6">
        <ResetDataSection pinEnabled={pinEnabled} />
      </View>
    </Screen>
  );
}

function ResetDataSection({ pinEnabled }: { pinEnabled: boolean }) {
  const reset = useResetData();
  const verify = useVerifyPin();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [text, muted, danger] = useCSSVariable([
    '--color-foreground',
    '--color-foreground-muted',
    '--color-danger',
  ]) as (string | undefined)[];

  const runReset = async () => {
    try {
      await reset.mutateAsync();
    } catch {
      setError('Data gagal dihapus.');
    }
  };

  return (
    <View className="border-t border-border bg-surface">
      <ListItem
        testID="settings.reset.row"
        title="Reset Data"
        subtitle="Hapus semua data dan mulai dari onboarding"
        leading={<RotateCcw size={24} strokeWidth={2} color={danger} />}
        onPress={() => setConfirmOpen(true)}
      />

      <ConfirmDialog
        visible={confirmOpen}
        title="Hapus semua data?"
        body="Semua produk, stok, dan pengaturan di perangkat ini akan dihapus permanen. Backup manual belum tersedia di M4."
        confirmLabel="Lanjut"
        destructive
        requireText="HAPUS"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          if (pinEnabled) {
            setPin('');
            setError(null);
            setPinOpen(true);
          } else {
            void runReset();
          }
        }}
      />

      <Modal visible={pinOpen} transparent animationType="fade" onRequestClose={() => setPinOpen(false)}>
        <View className="flex-1 justify-center bg-overlay px-6">
          <View className="gap-4 rounded-xl bg-surface p-5">
            <Text className="text-h3 font-semibold" style={{ color: text }}>
              Masukkan PIN
            </Text>
            <Text className="text-body-sm" style={{ color: muted }}>
              PIN diperlukan untuk menghapus data.
            </Text>
            <Input
              label="PIN"
              value={pin}
              onChangeText={(value) => setPin(value.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              secureTextEntry
              error={error ?? undefined}
            />
            <View className="flex-row justify-end gap-2">
              <Pressable
                accessibilityRole="button"
                onPress={() => setPinOpen(false)}
                className="h-12 items-center justify-center rounded-md px-4"
              >
                <Text className="text-body font-semibold" style={{ color: muted }}>
                  Batal
                </Text>
              </Pressable>
              <Button
                variant="danger"
                loading={verify.isPending || reset.isPending}
                onPress={() => {
                  void (async () => {
                    setError(null);
                    try {
                      await verify.mutateAsync(pin);
                      setPinOpen(false);
                      await runReset();
                    } catch (caught) {
                      setError(
                        caught instanceof AuthError ? caught.userMessage : 'PIN gagal diverifikasi.',
                      );
                    }
                  })();
                }}
              >
                Hapus Data
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      {error && !pinOpen ? <Text className="px-4 pb-3 text-caption text-danger">{error}</Text> : null}
    </View>
  );
}
