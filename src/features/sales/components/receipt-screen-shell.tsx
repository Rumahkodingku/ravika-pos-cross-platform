import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Share2, X } from 'lucide-react-native';

import { Button } from '@/ui/components/button';
import { Header } from '@/ui/components/header';
import { IconButton } from '@/ui/components/icon-button';
import { Screen } from '@/ui/components/screen';

type ReceiptScreenShellProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  onSharePng: () => void;
  onShareText: () => void;
  pngTestID: string;
  textTestID: string;
  closeTestID: string;
  sharingPng?: boolean;
  pngAvailable?: boolean;
  ready?: boolean;
  error?: string | null;
};

export function ReceiptScreenShell({
  title,
  children,
  onClose,
  onSharePng,
  onShareText,
  pngTestID,
  textTestID,
  closeTestID,
  sharingPng = false,
  pngAvailable = true,
  ready = true,
  error,
}: ReceiptScreenShellProps) {
  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Header
        title={title}
        showBack
        onBack={onClose}
        actions={
          <IconButton
            icon={X}
            accessibilityLabel="Tutup struk"
            testID={closeTestID}
            onPress={onClose}
          />
        }
      />
      <ScrollView contentContainerClassName="gap-4 p-4 pb-8">
        <View className="items-center">
          <View className="w-full overflow-hidden rounded-lg border border-receipt-border" style={{ maxWidth: 360 }}>
            {children}
          </View>
        </View>

        {error ? (
          <Text className="text-center text-caption text-danger">{error}</Text>
        ) : null}

        <View className="gap-2">
          <Button
            variant="secondary"
            leftIcon={Share2}
            testID={pngTestID}
            onPress={onSharePng}
            loading={sharingPng}
            disabled={!pngAvailable || !ready}
          >
            Bagikan PNG
          </Button>
          {!pngAvailable ? (
            <Text className="text-center text-caption text-foreground-muted">
              Berbagi file tidak tersedia di perangkat ini. Teks tetap bisa dibagikan.
            </Text>
          ) : null}
          <Button
            variant="secondary"
            leftIcon={Share2}
            testID={textTestID}
            onPress={onShareText}
            disabled={!ready}
          >
            Bagikan Teks
          </Button>
        </View>
      </ScrollView>
    </Screen>
  );
}
