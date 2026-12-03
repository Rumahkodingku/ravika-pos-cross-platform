import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { ChartColumn, House, Menu, Package, ShoppingCart } from 'lucide-react-native';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const [surface, border, primary, muted] = useCSSVariable([
    '--color-surface',
    '--color-border',
    '--color-primary',
    '--color-foreground-muted',
  ]) as (string | undefined)[];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: primary,
        tabBarInactiveTintColor: muted,
        tabBarStyle: {
          height: 64 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom,
          backgroundColor: surface,
          borderTopColor: border,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
          tabBarIcon: ({ color }) => <House size={24} strokeWidth={2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="kasir"
        options={{
          title: 'Kasir',
          tabBarIcon: ({ color }) => <ShoppingCart size={24} strokeWidth={2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="produk"
        options={{
          title: 'Produk',
          tabBarIcon: ({ color }) => <Package size={24} strokeWidth={2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="laporan"
        options={{
          title: 'Laporan',
          tabBarIcon: ({ color }) => <ChartColumn size={24} strokeWidth={2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="lainnya"
        options={{
          title: 'Lainnya',
          tabBarIcon: ({ color }) => <Menu size={24} strokeWidth={2} color={color} />,
        }}
      />
    </Tabs>
  );
}
