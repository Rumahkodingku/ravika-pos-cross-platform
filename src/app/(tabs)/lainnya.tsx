import { Menu } from 'lucide-react-native';

import { PlaceholderScreen } from '@/features/system';

export default function LainnyaRoute() {
  return (
    <PlaceholderScreen
      title="Lainnya"
      description="Pengeluaran, tutup buku, backup, dan pengaturan tersedia di M3–M4."
      icon={Menu}
    />
  );
}
