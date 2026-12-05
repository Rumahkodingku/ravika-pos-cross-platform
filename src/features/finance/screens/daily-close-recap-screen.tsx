import { useEffect, useRef, useState } from 'react';
import { ScrollView, Share, Text, View } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { deleteAsync } from 'expo-file-system/legacy';
import { captureRef } from 'react-native-view-shot';
import { RotateCcw, Share2, X } from 'lucide-react-native';

import { buildCloseRecapText } from '../domain/close-recap-text';
import { useDailyCloseRecap } from '../hooks/use-daily-close';
import { CloseRecapDocument } from '../components/close-recap-document';
import { useBusinessProfile } from '@/features/system/hooks/use-settings';
import { Button } from '@/ui/components/button';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { IconButton } from '@/ui/components/icon-button';
import { Screen } from '@/ui/components/screen';
import { Skeleton } from '@/ui/components/skeleton';

const fallbackProfile = { name: 'RAVIKA POS', address: null, phone: null };

export function DailyCloseRecapScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ date: string }>();
  const date = params.date ?? '';
  const recap = useDailyCloseRecap(date);
  const profile = useBusinessProfile();
  const documentRef = useRef<View>(null);
  const [layout, setLayout] = useState<{ width: number; height: number } | null>(null);
  const [sharing, setSharing] = useState(false);
  const [canShareFile, setCanShareFile] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Sharing.isAvailableAsync().then((available) => {
      if (active) setCanShareFile(available);
    });
    return () => {
      active = false;
    };
  }, []);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) setLayout({ width, height });
  };

  const sharePng = async () => {
    if (!documentRef.current || !layout || sharing) return;
    setSharing(true);
    setError(null);
    let uri: string | null = null;

    try {
      uri = await captureRef(documentRef.current, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
        width: 720,
        height: Math.round((720 * layout.height) / layout.width),
      });
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Bagikan rekap tutup buku',
      });
    } catch {
      setError('Rekap gagal dibagikan. Data tutup buku tetap tersimpan.');
    } finally {
      if (uri) {
        try {
          await deleteAsync(uri, { idempotent: true });
        } catch {
          // Temp file cleanup is best effort.
        }
      }
      setSharing(false);
    }
  };

  const shareText = async () => {
    if (!recap.data) return;
    try {
      await Share.share({
        title: `Rekap tutup buku ${date}`,
        message: buildCloseRecapText(recap.data, profile.data ?? fallbackProfile),
      });
    } catch {
      setError('Teks rekap gagal dibagikan.');
    }
  };

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Header
        title="Rekap Tutup Buku"
        showBack
        actions={
          <IconButton
            icon={X}
            accessibilityLabel="Tutup rekap"
            testID="close.receipt.close"
            onPress={() => router.back()}
          />
        }
      />

      {recap.isLoading ? (
        <View className="gap-3 p-4">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </View>
      ) : recap.isError || !recap.data ? (
        <ErrorState onRetry={() => void recap.refetch()} />
      ) : (
        <View className="flex-1">
          <ScrollView contentContainerClassName="gap-4 p-4 pb-8">
            <View className="items-center">
              <View
                ref={documentRef}
                collapsable={false}
                onLayout={onLayout}
                className="w-full overflow-hidden rounded-lg border border-receipt-border"
                style={{ maxWidth: 360 }}
              >
                <CloseRecapDocument data={recap.data} profile={profile.data ?? fallbackProfile} />
              </View>
            </View>

            {recap.data.isStale ? (
              <View className="rounded-lg border border-warning bg-warning-soft p-4">
                <Text className="text-body-sm font-semibold text-warning">Perlu tutup ulang</Text>
                <Text className="mt-1 text-body-sm text-foreground-secondary">
                  Ada data berubah setelah snapshot ini disimpan.
                </Text>
              </View>
            ) : null}

            {error ? <Text className="text-center text-caption text-danger">{error}</Text> : null}
          </ScrollView>

          <View className="gap-2 border-t border-border bg-surface p-4">
            <Button
              variant="secondary"
              leftIcon={Share2}
              testID="close.receipt.share.png"
              loading={sharing}
              disabled={!canShareFile || !layout}
              onPress={() => void sharePng()}
            >
              Bagikan PNG
            </Button>
            {!canShareFile ? (
              <Text className="text-center text-caption text-foreground-muted">
                Berbagi file tidak tersedia di perangkat ini. Teks tetap bisa dibagikan.
              </Text>
            ) : null}
            <Button
              variant="secondary"
              leftIcon={Share2}
              testID="close.receipt.share.text"
              onPress={() => void shareText()}
            >
              Bagikan Teks
            </Button>
            <Button
              leftIcon={RotateCcw}
              testID="close.receipt.reclose"
              onPress={() => router.replace(`/tutup-buku?date=${date}`)}
            >
              Tutup Ulang
            </Button>
          </View>
        </View>
      )}
    </Screen>
  );
}
