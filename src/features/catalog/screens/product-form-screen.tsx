import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { ValidationError } from '@/core/domain/errors';
import { parseIDRInput } from '@/core/domain/money';
import { asQtyMilli, formatQty, formatSignedQty, parseQtyInput } from '@/core/domain/quantity';
import { useCategories } from '../hooks/use-categories';
import { useCanDeleteProduct, useCreateProduct, useDeleteProduct, useProduct, useUpdateProduct } from '../hooks/use-products';
import { productFormSchema } from '../schemas/product.schema';
import type { ProductFormValues } from '../schemas/product.schema';
import { Button } from '@/ui/components/button';
import { Card } from '@/ui/components/card';
import { ConfirmDialog } from '@/ui/components/confirm-dialog';
import { CurrencyInput } from '@/ui/components/currency-input';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Input } from '@/ui/components/input';
import { QuantityInput } from '@/ui/components/quantity-input';
import { ScrollScreen } from '@/ui/components/scroll-screen';
import { Select } from '@/ui/components/select';
import { SwitchRow } from '@/ui/components/switch-row';

const emptyValues: ProductFormValues = {
  name: '',
  sku: '',
  categoryId: '',
  sellPrice: '',
  costPrice: '0',
  unit: 'pcs',
  trackStock: true,
  stockInitial: '',
  minStock: '0',
  isFavorite: false,
  isActive: true,
};

export function ProductFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const productId = typeof params.id === 'string' ? params.id : undefined;
  const isEdit = Boolean(productId);

  const product = useProduct(productId ?? '');
  const categories = useCategories();
  const canDelete = useCanDeleteProduct(productId ?? '');
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const remove = useDeleteProduct();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const hydratedProductId = useRef<string | null>(null);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: emptyValues,
  });
  const trackStock = useWatch({ control: form.control, name: 'trackStock' });
  const unit = useWatch({ control: form.control, name: 'unit' });

  useEffect(() => {
    if (!product.data || hydratedProductId.current === product.data.id) return;
    hydratedProductId.current = product.data.id;
    form.reset({
      name: product.data.name,
      sku: product.data.sku ?? '',
      categoryId: product.data.categoryId ?? '',
      sellPrice: String(product.data.sellPrice),
      costPrice: String(product.data.costPrice),
      unit: product.data.unit,
      trackStock: product.data.trackStock,
      stockInitial: formatQty(asQtyMilli(product.data.stockMilli >= 0 ? product.data.stockMilli : 0)),
      minStock: formatQty(asQtyMilli(product.data.minStockMilli)),
      isFavorite: product.data.isFavorite,
      isActive: product.data.isActive,
    });
  }, [form, product.data]);

  const leave = () => {
    if (form.formState.isDirty) setDiscardOpen(true);
    else router.back();
  };

  const submit = form.handleSubmit(async (values) => {
    setFormError(null);

    const sellPrice = parseIDRInput(values.sellPrice);
    const costPrice = parseIDRInput(values.costPrice);
    const stockMilli = parseQtyInput(values.stockInitial || '0');
    const minStockMilli = parseQtyInput(values.minStock || '0');

    if (sellPrice === null || costPrice === null || stockMilli === null || minStockMilli === null) {
      setFormError('Periksa kembali harga dan stok.');
      return;
    }

    const input = {
      name: values.name,
      sku: values.sku || null,
      categoryId: values.categoryId || null,
      sellPrice,
      costPrice,
      unit: values.unit,
      trackStock: values.trackStock,
      stockMilli,
      minStockMilli,
      isFavorite: values.isFavorite,
      isActive: values.isActive,
    };

    try {
      if (productId) await update.mutateAsync({ id: productId, input });
      else await create.mutateAsync(input);
      form.reset(values);
      router.back();
    } catch (caught) {
      if (caught instanceof ValidationError) {
        for (const [field, message] of Object.entries(caught.details)) {
          form.setError(field as keyof ProductFormValues, { message });
        }
        setFormError(caught.userMessage);
      } else {
        setFormError('Produk gagal disimpan.');
      }
    }
  });

  if (isEdit && product.isLoading) {
    return (
      <ScrollScreen header={<Header title="Ubah Produk" showBack onBack={leave} />}>
        <Text className="text-body text-foreground-muted">Memuat produk...</Text>
      </ScrollScreen>
    );
  }

  if (isEdit && (product.isError || product.data === null)) {
    return (
      <ScrollScreen header={<Header title="Ubah Produk" showBack onBack={leave} />}>
        <ErrorState title="Produk tidak ditemukan" body="Produk mungkin sudah dihapus." />
      </ScrollScreen>
    );
  }

  const categoryOptions = [
    { value: '', label: 'Tanpa kategori' },
    ...(categories.data ?? []).map((category) => ({ value: category.id, label: category.name })),
  ];

  return (
    <ScrollScreen
      header={<Header title={isEdit ? 'Ubah Produk' : 'Produk Baru'} showBack onBack={leave} />}
      footer={
        <View className="gap-2">
          <Button
            testID="product.form.save"
            onPress={() => void submit()}
            loading={create.isPending || update.isPending}
            disabled={create.isPending || update.isPending}
          >
            Simpan
          </Button>
          {isEdit && canDelete.data ? (
            <Button variant="danger" onPress={() => setDeleteOpen(true)}>
              Hapus Produk
            </Button>
          ) : null}
        </View>
      }
    >
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Input
            label="Nama produk"
            testID="product.form.name"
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
        name="sku"
        render={({ field, fieldState }) => (
          <Input
            label="SKU (opsional)"
            testID="product.form.sku"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoCapitalize="characters"
            maxLength={50}
            helper="Unik, tidak membedakan huruf besar/kecil."
          />
        )}
      />

      <Controller
        control={form.control}
        name="categoryId"
        render={({ field, fieldState }) => (
          <Select
            label="Kategori"
            value={field.value}
            options={categoryOptions}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={form.control}
        name="sellPrice"
        render={({ field, fieldState }) => (
          <CurrencyInput
            label="Harga jual"
            testID="product.form.sell-price"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={form.control}
        name="costPrice"
        render={({ field, fieldState }) => (
          <CurrencyInput
            label="Harga modal"
            testID="product.form.cost-price"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
            helper="Dipakai untuk nilai stok."
          />
        )}
      />

      <Controller
        control={form.control}
        name="unit"
        render={({ field, fieldState }) => (
          <Input
            label="Satuan"
            testID="product.form.unit"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            maxLength={20}
            placeholder="pcs, kg, liter"
          />
        )}
      />

      <Controller
        control={form.control}
        name="trackStock"
        render={({ field }) => (
          <SwitchRow
            label="Lacak stok"
            description="Matikan untuk produk tanpa stok."
            value={field.value}
            onValueChange={field.onChange}
            testID="product.form.track-stock"
          />
        )}
      />

      {trackStock ? (
        <>
          {isEdit && product.data ? (
            <Card className="gap-2">
              <Text className="text-caption text-foreground-muted">Stok saat ini</Text>
              <Text className="text-amount-md font-semibold tabular-nums text-foreground">
                {formatSignedQty(product.data.stockMilli, product.data.unit)}
              </Text>
              <Text className="text-caption text-foreground-muted">
                Stok tidak diubah dari form ini.
              </Text>
              <View className="flex-row gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1"
                  onPress={() => router.push(`/produk/${productId}/stok`)}
                >
                  Sesuaikan stok
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1"
                  onPress={() => router.push(`/produk/${productId}/mutasi`)}
                >
                  Riwayat mutasi
                </Button>
              </View>
            </Card>
          ) : (
            <Controller
              control={form.control}
              name="stockInitial"
              render={({ field, fieldState }) => (
                <QuantityInput
                  label="Stok awal"
                  testID="product.form.stock-initial"
                  value={field.value}
                  onChangeText={field.onChange}
                  unit={unit}
                  error={fieldState.error?.message}
                  helper="Membuat catatan stok awal."
                />
              )}
            />
          )}

          <Controller
            control={form.control}
            name="minStock"
            render={({ field, fieldState }) => (
              <QuantityInput
                label="Stok minimum"
                testID="product.form.min-stock"
                value={field.value}
                onChangeText={field.onChange}
                unit={unit}
                error={fieldState.error?.message}
                helper="Tampil di peringatan stok kritis."
              />
            )}
          />
        </>
      ) : null}

      <Controller
        control={form.control}
        name="isFavorite"
        render={({ field }) => (
          <SwitchRow
            label="Favorit"
            description="Tampil lebih dulu di kasir M2."
            value={field.value}
            onValueChange={field.onChange}
            testID="product.form.favorite"
          />
        )}
      />

      <Controller
        control={form.control}
        name="isActive"
        render={({ field }) => (
          <SwitchRow
            label="Aktif"
            description="Produk nonaktif tidak dijual."
            value={field.value}
            onValueChange={field.onChange}
            testID="product.form.active"
          />
        )}
      />

      {formError ? <Text className="text-caption text-danger">{formError}</Text> : null}

      <ConfirmDialog
        visible={deleteOpen}
        title="Hapus produk?"
        body="Produk hanya bisa dihapus jika belum pernah dijual atau disesuaikan stoknya."
        confirmLabel="Hapus"
        destructive
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false);
          if (!productId) return;
          void remove
            .mutateAsync(productId)
            .then(() => router.back())
            .catch(() => setFormError('Produk tidak bisa dihapus.'));
        }}
      />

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
