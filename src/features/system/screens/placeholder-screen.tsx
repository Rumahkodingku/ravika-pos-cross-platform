import type { LucideIcon } from 'lucide-react-native';

import { Screen } from '@/ui/components/screen';
import { Header } from '@/ui/components/header';
import { EmptyState } from '@/ui/components/empty-state';

type PlaceholderScreenProps = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export function PlaceholderScreen({ title, description, icon }: PlaceholderScreenProps) {
  return (
    <Screen edges={['left', 'right']}>
      <Header title={title} />
      <EmptyState icon={icon} title={title} body={description} />
    </Screen>
  );
}
