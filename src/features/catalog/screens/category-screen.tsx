import { useState } from 'react';
import { Modal, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Plus, Tags } from 'lucide-react-native';

import { AppError, ValidationError } from '@/core/domain/errors';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../hooks/use-categories';
import type { CategoryRow as CategoryRowData } from '../repositories/category.repository';
import { CategoryRow } from '../components/category-row';
import { Button } from '@/ui/components/button';
import { ConfirmDialog } from '@/ui/components/confirm-dialog';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { IconButton } from '@/ui/components/icon-button';
import { Input } from '@/ui/components/input';
import { Screen } from '@/ui/components/screen';

export function CategoryScreen() {
  const query = useCategories();
  const create = useCreateCategory();
  const update = useUpdateCategory();
  const remove = useDeleteCategory();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRowData | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<CategoryRowData | null>(null);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (category: CategoryRowData) => {
    setEditing(category);
    setName(category.name);
    setError(null);
    setEditorOpen(true);
  };

  const save = async () => {
    setError(null);
    const trimmed = name.trim();
    if (!trimmed) return setError('Nama kategori wajib diisi.');
    if (trimmed.length > 100) return setError('Nama maksimal 100 karakter.');

    try {
      if (editing) await update.mutateAsync({ id: editing.id, name: trimmed });
      else await create.mutateAsync(trimmed);
      setEditorOpen(false);
    } catch (caught) {
      setError(
        caught instanceof ValidationError
          ? Object.values(caught.details)[0] ?? caught.userMessage
          : caught instanceof AppError
            ? caught.userMessage
            : 'Kategori gagal disimpan.',
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      setDeleting(null);
    } catch (caught) {
      setError(
        caught instanceof AppError ? caught.userMessage : 'Kategori gagal dihapus.',
      );
      setDeleting(null);
    }
  };

  return (
    <Screen edges={['left', 'right']}>
      <Header
        title="Kategori"
        showBack
        actions={
          <IconButton
            icon={Plus}
            accessibilityLabel="Tambah kategori"
            testID="category.list.add"
            onPress={openAdd}
          />
        }
      />

      {query.isLoading ? (
        <Text className="p-4 text-body text-foreground-muted">Memuat kategori...</Text>
      ) : query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : (
        <FlashList
          data={query.data ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <CategoryRow
              category={item}
              onEdit={() => openEdit(item)}
              onDelete={() => setDeleting(item)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={Tags}
              title="Belum ada kategori"
              body="Kategori membantu mengelompokkan produk."
              actionLabel="Tambah Kategori"
              onAction={openAdd}
            />
          }
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}

      {error && !editorOpen ? (
        <Text className="px-4 py-2 text-caption text-danger">{error}</Text>
      ) : null}

      <Modal visible={editorOpen} transparent animationType="fade" onRequestClose={() => setEditorOpen(false)}>
        <View className="flex-1 justify-center bg-overlay px-6">
          <View className="gap-4 rounded-xl bg-surface p-5">
            <Text className="text-h3 font-semibold text-foreground">
              {editing ? 'Ubah Kategori' : 'Kategori Baru'}
            </Text>
            <Input
              label="Nama kategori"
              testID="category.form.name"
              value={name}
              onChangeText={setName}
              error={error ?? undefined}
              maxLength={100}
              autoFocus
            />
            <View className="flex-row justify-end gap-2">
              <Button variant="secondary" onPress={() => setEditorOpen(false)}>
                Batal
              </Button>
              <Button
                testID="category.form.save"
                onPress={() => void save()}
                loading={create.isPending || update.isPending}
              >
                Simpan
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={Boolean(deleting)}
        title="Hapus kategori?"
        body={`Kategori ${deleting?.name ?? ''} hanya bisa dihapus jika tidak dipakai produk.`}
        confirmLabel="Hapus"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
      />
    </Screen>
  );
}
