import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';

import { AppError } from '@/core/domain/errors';
import {
  useCreateExpenseCategory,
  useDeleteExpenseCategory,
  useExpenseCategories,
  useRenameExpenseCategory,
} from '../hooks/use-expense-categories';
import type { ExpenseCategoryUsage } from '../types';
import { ExpenseCategoryRow } from '../components/expense-category-row';
import { Button } from '@/ui/components/button';
import { ConfirmDialog } from '@/ui/components/confirm-dialog';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { IconButton } from '@/ui/components/icon-button';
import { Input } from '@/ui/components/input';
import { Screen } from '@/ui/components/screen';
import { Skeleton } from '@/ui/components/skeleton';
export function ExpenseCategoryScreen() {
  const categories = useExpenseCategories();
  const create = useCreateExpenseCategory();
  const rename = useRenameExpenseCategory();
  const remove = useDeleteExpenseCategory();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<ExpenseCategoryUsage | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<ExpenseCategoryUsage | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (category: ExpenseCategoryUsage) => {
    setEditing(category);
    setName(category.name);
    setError(null);
    setEditorOpen(true);
  };

  const submit = async () => {
    setError(null);
    if (!name.trim()) {
      setError('Nama kategori wajib diisi.');
      return;
    }
    try {
      if (editing) await rename.mutateAsync({ id: editing.id, name });
      else await create.mutateAsync(name);
      setEditorOpen(false);
    } catch (caught) {
      setError(caught instanceof AppError ? caught.userMessage : 'Kategori gagal disimpan.');
    }
  };

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Header
        title="Kategori Pengeluaran"
        showBack
        actions={
          <IconButton
            icon={Plus}
            accessibilityLabel="Tambah kategori"
            testID="expense.category.add"
            onPress={openCreate}
          />
        }
      />

      {categories.isLoading ? (
        <View className="gap-3 p-4">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </View>
      ) : categories.isError ? (
        <ErrorState onRetry={() => void categories.refetch()} />
      ) : (
        <View className="mt-4">
          {(categories.data ?? []).map((category) => (
            <ExpenseCategoryRow
              key={category.id}
              category={category}
              onEdit={() => openEdit(category)}
              onDelete={() => setDeleting(category)}
            />
          ))}
        </View>
      )}

      <Modal
        visible={editorOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setEditorOpen(false)}
      >
        <View className="flex-1 justify-center bg-overlay px-6">
          <View className="gap-4 rounded-xl bg-surface p-5">
            <Text className="text-h3 font-semibold text-foreground">
              {editing ? 'Ubah Kategori' : 'Kategori Baru'}
            </Text>
            <Input
              label="Nama kategori"
              value={name}
              onChangeText={setName}
              maxLength={50}
              autoFocus
              error={error ?? undefined}
            />
            <View className="flex-row justify-end gap-2">
              <Pressable
                accessibilityRole="button"
                onPress={() => setEditorOpen(false)}
                className="h-12 items-center justify-center rounded-md px-4"
              >
                <Text className="text-body font-semibold text-foreground-secondary">Batal</Text>
              </Pressable>
              <Button loading={create.isPending || rename.isPending} onPress={() => void submit()}>
                Simpan
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={Boolean(deleting)}
        title="Hapus kategori?"
        body={`Kategori "${deleting?.name ?? ''}" akan dihapus permanen.`}
        confirmLabel="Hapus"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          const target = deleting;
          setDeleting(null);
          if (!target) return;
          void (async () => {
            try {
              await remove.mutateAsync(target.id);
            } catch (caught) {
              setError(caught instanceof AppError ? caught.userMessage : 'Kategori gagal dihapus.');
            }
          })();
        }}
      />

      {error && !editorOpen ? (
        <Text className="mx-4 mt-3 text-caption text-danger">{error}</Text>
      ) : null}
    </Screen>
  );
}
