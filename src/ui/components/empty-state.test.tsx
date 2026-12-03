import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { Inbox } from 'lucide-react-native';

import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  it('shows the next action and calls it', async () => {
    const onAction = jest.fn();
    const view = await render(
      <EmptyState
        icon={Inbox}
        title="Belum ada produk"
        body="Tambahkan produk pertama."
        actionLabel="Tambah Produk"
        onAction={onAction}
      />,
    );

    expect(view.getByText('Belum ada produk')).toBeTruthy();
    expect(view.getByText('Tambahkan produk pertama.')).toBeTruthy();

    fireEvent.press(view.getByRole('button', { name: 'Tambah Produk' }));

    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
