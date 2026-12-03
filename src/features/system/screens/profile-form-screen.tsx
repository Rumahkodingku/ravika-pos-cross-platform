import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { z } from 'zod';

import { ValidationError } from '@/core/domain/errors';
import { useBusinessProfile, useUpdateProfile } from '../hooks/use-settings';
import { businessTypes } from '../services/onboarding.service';
import { Button } from '@/ui/components/button';
import { ConfirmDialog } from '@/ui/components/confirm-dialog';
import { Header } from '@/ui/components/header';
import { Input } from '@/ui/components/input';
import { ScrollScreen } from '@/ui/components/scroll-screen';
import { Select } from '@/ui/components/select';

const profileFormSchema = z.object({
  name: z.string().trim().min(1, 'Nama usaha wajib diisi.').max(100, 'Nama maksimal 100 karakter.'),
  businessType: z.enum(businessTypes, { message: 'Jenis usaha tidak valid.' }),
  address: z.string().trim().max(200, 'Alamat maksimal 200 karakter.'),
  phone: z.string().trim().max(30, 'Telepon maksimal 30 karakter.'),
  receiptFooter: z
    .string()
    .trim()
    .min(1, 'Footer struk wajib diisi.')
    .max(100, 'Footer maksimal 100 karakter.'),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

const businessOptions = [
  { value: 'retail', label: 'Retail / toko' },
  { value: 'warung_kelontong', label: 'Warung / kelontong' },
  { value: 'fnb', label: 'Makanan & minuman' },
  { value: 'jasa', label: 'Jasa' },
  { value: 'grosir', label: 'Grosir' },
  { value: 'lainnya', label: 'Lainnya' },
];

export function ProfileFormScreen() {
  const router = useRouter();
  const profile = useBusinessProfile();
  const update = useUpdateProfile();
  const [discardOpen, setDiscardOpen] = useState(false);
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: '',
      businessType: 'retail',
      address: '',
      phone: '',
      receiptFooter: 'Terima kasih',
    },
  });

  useEffect(() => {
    if (!profile.data) return;
    form.reset({
      name: profile.data.name,
      businessType: profile.data.businessType,
      address: profile.data.address ?? '',
      phone: profile.data.phone ?? '',
      receiptFooter: profile.data.receiptFooter,
    });
  }, [form, profile.data]);

  const submit = form.handleSubmit(async (values) => {
    try {
      await update.mutateAsync({
        name: values.name,
        businessType: values.businessType,
        address: values.address || null,
        phone: values.phone || null,
        receiptFooter: values.receiptFooter,
      });
      router.back();
    } catch (caught) {
      if (caught instanceof ValidationError) {
        for (const [field, message] of Object.entries(caught.details)) {
          form.setError(field as keyof ProfileFormValues, { message });
        }
      }
    }
  });

  return (
    <ScrollScreen
      header={
        <Header
          title="Profil Usaha"
          showBack
          onBack={() => (form.formState.isDirty ? setDiscardOpen(true) : router.back())}
        />
      }
      footer={
        <Button onPress={() => void submit()} loading={update.isPending} disabled={update.isPending}>
          Simpan
        </Button>
      }
    >
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Input
            label="Nama usaha"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            maxLength={100}
          />
        )}
      />
      <Controller
        control={form.control}
        name="businessType"
        render={({ field, fieldState }) => (
          <Select
            label="Jenis usaha"
            value={field.value}
            options={businessOptions}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={form.control}
        name="address"
        render={({ field, fieldState }) => (
          <Input
            label="Alamat (opsional)"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            multiline
            maxLength={200}
          />
        )}
      />
      <Controller
        control={form.control}
        name="phone"
        render={({ field, fieldState }) => (
          <Input
            label="Telepon (opsional)"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            keyboardType="phone-pad"
            maxLength={30}
          />
        )}
      />
      <Controller
        control={form.control}
        name="receiptFooter"
        render={({ field, fieldState }) => (
          <Input
            label="Footer struk"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            maxLength={100}
            helper="Dipakai di struk M2."
          />
        )}
      />
      <View className="flex-row items-center justify-between">
        <Text className="text-caption text-foreground-muted">Tersimpan di perangkat</Text>
      </View>

      <ConfirmDialog
        visible={discardOpen}
        title="Buang perubahan?"
        body="Isian yang belum disimpan akan hilang."
        confirmLabel="Buang"
        destructive
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          setDiscardOpen(false);
          router.back();
        }}
      />
    </ScrollScreen>
  );
}
