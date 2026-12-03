import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { create } from 'zustand';
import { CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react-native';

import { cn } from '@/core/utils/cn';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

type ToastItem = {
  id: number;
  message: string;
  variant: ToastVariant;
};

type ToastStore = {
  toasts: ToastItem[];
  show: (message: string, variant?: ToastVariant) => void;
  dismiss: (id: number) => void;
};

let nextId = 1;

const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],
  show: (message, variant = 'info') => {
    const id = nextId++;
    set((state) => ({ toasts: [...state.toasts, { id, message, variant }].slice(-3) }));
    setTimeout(() => get().dismiss(id), 4000);
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));

export function useToast() {
  return useToastStore((state) => state.show);
}

const containerClass: Record<ToastVariant, string> = {
  success: 'bg-success-soft',
  error: 'bg-danger-soft',
  warning: 'bg-warning-soft',
  info: 'bg-info-soft',
};

const textClass: Record<ToastVariant, string> = {
  success: 'text-success',
  error: 'text-danger',
  warning: 'text-warning',
  info: 'text-info',
};

const iconMap = {
  success: CircleCheck,
  error: CircleX,
  warning: TriangleAlert,
  info: Info,
} as const;

function ToastRow({ toast }: { toast: ToastItem }) {
  const Icon = iconMap[toast.variant];
  const [iconColor, textColor] = useCSSVariable([
    toast.variant === 'success'
      ? '--color-success'
      : toast.variant === 'error'
        ? '--color-danger'
        : toast.variant === 'warning'
          ? '--color-warning'
          : '--color-info',
    toast.variant === 'success'
      ? '--color-success'
      : toast.variant === 'error'
        ? '--color-danger'
        : toast.variant === 'warning'
          ? '--color-warning'
          : '--color-info',
  ]) as (string | undefined)[];

  return (
    <View
      accessibilityLiveRegion="polite"
      className={cn('min-h-12 flex-row items-center gap-2 rounded-md px-4 py-3', containerClass[toast.variant])}
    >
      <Icon size={20} strokeWidth={2} color={iconColor} />
      <Text className={cn('flex-1 text-body-sm', textClass[toast.variant])} style={{ color: textColor }}>
        {toast.message}
      </Text>
    </View>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const toasts = useToastStore((state) => state.toasts);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    return () => useToastStore.setState({ toasts: [] });
  }, []);

  return (
    <View className="flex-1">
      {children}
      <View
        pointerEvents="box-none"
        className="absolute left-0 right-0 gap-2 px-4"
        style={{ bottom: insets.bottom + 16 }}
      >
        {toasts.map((toast) => (
          <ToastRow key={toast.id} toast={toast} />
        ))}
      </View>
    </View>
  );
}
