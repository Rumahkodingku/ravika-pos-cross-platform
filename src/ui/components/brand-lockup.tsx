import { Image, useColorScheme } from 'react-native';

import { logoAssets } from '@/ui/theme/logo';

type BrandLockupProps = {
  height?: number;
  variant?: 'light' | 'dark';
};

const aspectRatio = 1290 / 262;

export function BrandLockup({ height = 24, variant }: BrandLockupProps) {
  const scheme = useColorScheme();
  const resolved = variant ?? (scheme === 'dark' ? 'dark' : 'light');

  return (
    <Image
      accessibilityLabel="RAVIKA POS"
      accessible
      resizeMode="contain"
      source={resolved === 'dark' ? logoAssets.lockupDark : logoAssets.lockupLight}
      style={{ height, width: Math.round(height * aspectRatio) }}
    />
  );
}
