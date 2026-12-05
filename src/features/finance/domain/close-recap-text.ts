export type CloseRecapProfile = {
  name: string;
  address: string | null;
  phone: string | null;
};

export type CloseRecapTextData = {
  id?: string;
  businessDate: string;
  openingCash: number;
  cashSales: number;
  nonCashSales: number;
  cashRefunds: number;
  nonCashRefunds: number;
  cashExpenses: number;
  nonCashExpenses: number;
  expectedCash: number;
  actualCash: number;
  difference: number;
  note: string | null;
  closedAt: string;
  updatedAt?: string;
  isStale: boolean;
};

function rupiah(value: number): string {
  return `Rp${Math.abs(value).toLocaleString('id-ID')}`;
}

function signed(value: number): string {
  if (value === 0) return rupiah(0);
  return `${value < 0 ? '-' : '+'}${rupiah(value)}`;
}

export function buildCloseRecapText(
  data: CloseRecapTextData,
  profile: CloseRecapProfile,
): string {
  const lines = [profile.name];
  if (profile.address) lines.push(profile.address);
  if (profile.phone) lines.push(`Telp. ${profile.phone}`);
  lines.push(
    '',
    'REKAP TUTUP BUKU',
    data.businessDate,
    '--------------------------------',
    `Kas awal: ${rupiah(data.openingCash)}`,
    `Penjualan tunai: ${rupiah(data.cashSales)}`,
    `Penjualan non-tunai: ${rupiah(data.nonCashSales)}`,
    `Refund tunai: ${rupiah(data.cashRefunds)}`,
    `Refund non-tunai: ${rupiah(data.nonCashRefunds)}`,
    `Pengeluaran tunai: ${rupiah(data.cashExpenses)}`,
    `Pengeluaran non-tunai: ${rupiah(data.nonCashExpenses)}`,
    '--------------------------------',
    `Kas seharusnya: ${rupiah(data.expectedCash)}`,
    `Kas fisik: ${rupiah(data.actualCash)}`,
    `Selisih: ${signed(data.difference)}`,
  );
  if (data.note) lines.push(`Catatan: ${data.note}`);
  if (data.isStale) lines.push('Status: Perlu tutup ulang');
  lines.push('', 'RAVIKA POS');
  return lines.join('\n');
}
