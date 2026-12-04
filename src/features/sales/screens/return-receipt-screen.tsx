import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Share, Text, View } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { deleteAsync } from 'expo-file-system/legacy';
import { captureRef } from 'react-native-view-shot';

import { buildReturnReceiptText } from '../domain/receipt-text';
import { useReturnReceipt } from '../hooks/use-pos';
import { ReceiptScreenShell } from '../components/receipt-screen-shell';
import { ReceiptTemplate } from '../components/receipt-template';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Screen } from '@/ui/components/screen';

export function ReturnReceiptScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const receipt = useReturnReceipt(id ?? '');
  const receiptRef = useRef<View>(null);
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

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/transaksi');
  };

  if (receipt.isLoading) {
    return (
      <Screen>
        <Header title="Struk Retur" showBack onBack={close} />
        <View className="flex-1 items-center justify-center gap-3">
          <ActivityIndicator />
          <Text className="text-body-sm text-foreground-muted">Memuat struk...</Text>
        </View>
      </Screen>
    );
  }

  if (receipt.isError || !receipt.data) {
    return (
      <Screen>
        <Header title="Struk Retur" showBack onBack={close} />
        <ErrorState onRetry={receipt.refetch} />
      </Screen>
    );
  }

  const data = receipt.data;

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) setLayout({ width, height });
  };

  const sharePng = async () => {
    if (!receiptRef.current || !layout || sharing) return;
    setSharing(true);
    setError(null);
    let uri: string | null = null;

    try {
      uri = await captureRef(receiptRef.current, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
        width: 720,
        height: Math.round((720 * layout.height) / layout.width),
      });
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Bagikan struk retur',
      });
    } catch {
      setError('Struk retur gagal dibagikan. Retur tetap tersimpan.');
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
    try {
      await Share.share({
        title: `Struk retur ${data.return.number}`,
        message: buildReturnReceiptText(data),
      });
    } catch {
      setError('Teks struk retur gagal dibagikan.');
    }
  };

  return (
    <ReceiptScreenShell
      title="Struk Retur"
      onClose={close}
      onSharePng={() => void sharePng()}
      onShareText={() => void shareText()}
      pngTestID="return.receipt.share.png"
      textTestID="return.receipt.share.text"
      closeTestID="return.receipt.close"
      sharingPng={sharing}
      pngAvailable={canShareFile}
      ready={Boolean(layout)}
      error={error}
    >
      <View ref={receiptRef} collapsable={false} onLayout={onLayout}>
        <ReceiptTemplate kind="return" data={data} />
      </View>
    </ReceiptScreenShell>
  );
}
