import { asRupiah, formatIDR } from '@/core/domain/money';
import { asQtyMilli, formatQty } from '@/core/domain/quantity';
import { formatDateTimeID } from '@/core/domain/date';
import type { PaymentMethod, ReturnReceiptData, SaleReceiptData } from '../types';

const paymentLabel: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
  transfer: 'Transfer',
};

function profileLines(profile: SaleReceiptData['profile']): string[] {
  const lines = [profile.name];
  if (profile.address) lines.push(profile.address);
  if (profile.phone) lines.push(`Telp. ${profile.phone}`);
  return lines;
}

function divider(): string {
  return '--------------------------------';
}

function amountLine(label: string, amount: number): string {
  return `${label}: ${formatIDR(asRupiah(amount))}`;
}

export function buildSaleReceiptText(data: SaleReceiptData): string {
  const { transaction, profile } = data;
  const lines: string[] = [
    ...profileLines(profile),
    '',
    `No. ${transaction.number}`,
    formatDateTimeID(transaction.createdAt),
    divider(),
  ];

  for (const item of transaction.items) {
    lines.push(item.productName);
    lines.push(
      `${formatQty(asQtyMilli(item.qtyMilli), item.unit)} x ${formatIDR(asRupiah(item.unitPrice))}`,
    );
    lines.push(formatIDR(asRupiah(item.lineSubtotal)));
    lines.push('');
  }

  lines.push(divider());
  lines.push(amountLine('Subtotal', transaction.subtotal));
  if (transaction.discountAmount > 0) {
    lines.push(`Diskon: -${formatIDR(asRupiah(transaction.discountAmount))}`);
  }
  lines.push(amountLine('Total', transaction.total));
  lines.push(`Metode: ${paymentLabel[transaction.paymentMethod]}`);
  if (transaction.paymentMethod === 'cash' && transaction.cashReceived !== null) {
    lines.push(amountLine('Uang diterima', transaction.cashReceived));
    lines.push(amountLine('Kembali', transaction.changeAmount));
  }
  lines.push('');
  lines.push(profile.receiptFooter);
  return lines.join('\n');
}

export function buildReturnReceiptText(data: ReturnReceiptData): string {
  const { return: ret, profile } = data;
  const lines: string[] = [
    ...profileLines(profile),
    '',
    'STRUK RETUR',
    `No. ${ret.number}`,
    `Transaksi: ${ret.transactionNumber}`,
    formatDateTimeID(ret.createdAt),
    divider(),
  ];

  for (const item of ret.items) {
    lines.push(item.productName);
    lines.push(
      `${formatQty(asQtyMilli(item.qtyMilli), item.unit)} - ${formatIDR(asRupiah(item.refundAmount))}`,
    );
    lines.push('');
  }

  lines.push(divider());
  lines.push(amountLine('Total refund', ret.totalRefund));
  lines.push(`Metode refund: ${paymentLabel[ret.refundMethod]}`);
  if (ret.reason) lines.push(`Alasan: ${ret.reason}`);
  lines.push('');
  lines.push(profile.receiptFooter);
  return lines.join('\n');
}
