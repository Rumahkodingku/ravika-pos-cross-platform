import { ShoppingCart } from 'lucide-react-native';

import { PlaceholderScreen } from '@/features/system';

export default function KasirRoute() {
  return (
    <PlaceholderScreen
      title="Kasir"
      description="Grid produk, keranjang, dan pembayaran tersedia di M2."
      icon={ShoppingCart}
    />
  );
}
