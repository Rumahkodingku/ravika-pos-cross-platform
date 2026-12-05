import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';

type SheetProps = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  snapPoints?: (string | number)[];
  testID?: string;
};

export function Sheet({ visible, onClose, children, testID }: SheetProps) {
  const insets = useSafeAreaInsets();
  const [surface, border] = useCSSVariable([
    '--color-surface',
    '--color-border',
  ]) as (string | undefined)[];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-overlay">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tutup"
          onPress={onClose}
          className="flex-1"
        />
        <View
          className="rounded-t-xl bg-surface"
          style={{ maxHeight: '92%', backgroundColor: surface, paddingBottom: insets.bottom }}
        >
          <View className="items-center py-3">
            <View className="h-1 w-8 rounded-full" style={{ backgroundColor: border }} />
          </View>
          <ScrollView
            testID={testID}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 4,
              paddingBottom: 24,
              gap: 16,
            }}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
