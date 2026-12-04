import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

type FormFieldProps = {
  label: string;
  error?: string;
  helper?: string;
  required?: boolean;
  children: ReactNode;
};

export function FormField({ label, error, helper, required, children }: FormFieldProps) {
  return (
    <View className="gap-1.5">
      <Text className="text-body-sm font-medium text-foreground">
        {label}
        {required ? <Text className="text-danger"> *</Text> : null}
      </Text>
      {children}
      {error ? (
        <Text className="text-caption text-danger">{error}</Text>
      ) : helper ? (
        <Text className="text-caption text-foreground-muted">{helper}</Text>
      ) : null}
    </View>
  );
}
