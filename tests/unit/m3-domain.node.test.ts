import { describe, expect, test } from '@jest/globals';
import { asBusinessDate, isValidBusinessDate } from '@/core/domain/date';
import {
  dateRangeIncludes,
  endOfBusinessDateExclusiveIso,
  resolveDateRange,
  resolveStockPointDate,
  validateDateRange,
} from '@/core/domain/date-range';
import {
  calculateDifference,
  calculateExpectedCash,
  canCloseDate,
  isCloseStale,
} from '@/features/finance/domain/daily-close';
import { buildCloseRecapText } from '@/features/finance/domain/close-recap-text';
import { computeReportSummary } from '@/features/reports/domain/report-formulas';
import { formatIDRValue } from '@/core/domain/money';
import { expenseCommandSchemaFor } from '@/features/finance/schemas/expense.schema';
import { expenseCategoryCommandSchema } from '@/features/finance/schemas/expense-category.schema';

const clock = { now: () => new Date('2026-12-05T03:00:00.000Z') };
const today = asBusinessDate('2026-12-05');

describe('date range M3', () => {
  test('today covers one day', () => {
    expect(resolveDateRange('today', clock)).toEqual({ from: '2026-12-05', to: '2026-12-05' });
  });

  test('7d is inclusive 7 days', () => {
    expect(resolveDateRange('7d', clock)).toEqual({ from: '2026-11-29', to: '2026-12-05' });
  });

  test('month is month-to-date', () => {
    expect(resolveDateRange('month', clock)).toEqual({ from: '2026-12-01', to: '2026-12-05' });
  });

  test('custom range is inclusive and cannot be future', () => {
    expect(validateDateRange({ from: '2026-11-01', to: '2026-12-05' }, today)).toBe(true);
    expect(validateDateRange({ from: '2026-12-05', to: '2026-11-01' }, today)).toBe(false);
    expect(validateDateRange({ from: '2026-12-01', to: '2026-12-06' }, today)).toBe(false);
    expect(dateRangeIncludes({ from: '2026-12-01', to: '2026-12-05' }, today)).toBe(true);
  });

  test('stock point uses a single position date', () => {
    expect(resolveStockPointDate('today', clock)).toBe('2026-12-05');
    expect(resolveStockPointDate('7d', clock)).toBe('2026-11-29');
    expect(resolveStockPointDate('month', clock)).toBe('2026-12-01');
  });

  test('end of business date is local next-midnight in UTC', () => {
    expect(endOfBusinessDateExclusiveIso(asBusinessDate('2026-12-04'))).toBe(
      '2026-12-04T17:00:00.000Z',
    );
  });

  test('business date validation rejects impossible dates', () => {
    expect(isValidBusinessDate('2026-02-29')).toBe(false);
    expect(isValidBusinessDate('2026-12-05')).toBe(true);
  });
});

describe('daily close domain', () => {
  test('expected cash uses BR-023', () => {
    expect(
      calculateExpectedCash({
        openingCash: 100_000,
        cashSales: 50_000,
        cashRefunds: 5_000,
        cashExpenses: 10_000,
      }),
    ).toBe(135_000);
  });

  test('difference can be negative', () => {
    expect(calculateDifference(135_000, 140_000)).toBe(-5_000);
  });

  test('stale only when a mutation is newer than closed_at', () => {
    expect(isCloseStale('2026-12-05T10:00:00.000Z', null)).toBe(false);
    expect(isCloseStale('2026-12-05T10:00:00.000Z', '2026-12-05T09:59:59.000Z')).toBe(false);
    expect(isCloseStale('2026-12-05T10:00:00.000Z', '2026-12-05T10:00:01.000Z')).toBe(true);
  });

  test('close date rules honor snapshot and last closed date', () => {
    expect(
      canCloseDate({ date: today, today, lastClosedDate: null, hasSnapshot: false }),
    ).toBe(true);
    expect(
      canCloseDate({ date: today, today, lastClosedDate: '2026-12-04', hasSnapshot: false }),
    ).toBe(true);
    expect(
      canCloseDate({
        date: asBusinessDate('2026-12-04'),
        today,
        lastClosedDate: '2026-12-04',
        hasSnapshot: false,
      }),
    ).toBe(false);
    expect(
      canCloseDate({
        date: asBusinessDate('2026-12-04'),
        today,
        lastClosedDate: '2026-12-04',
        hasSnapshot: true,
      }),
    ).toBe(true);
    expect(
      canCloseDate({
        date: asBusinessDate('2026-12-06'),
        today,
        lastClosedDate: null,
        hasSnapshot: false,
      }),
    ).toBe(false);
  });
});

describe('report formulas', () => {
  test('summary subtracts discounts and returns', () => {
    const summary = computeReportSummary({
      grossSales: 100_000,
      discount: 10_000,
      returns: 5_000,
      cogs: 40_000,
      expenses: 3_000,
      transactionCount: 3,
      cashSales: 60_000,
      nonCashSales: 30_000,
      cashRefunds: 2_000,
      nonCashRefunds: 3_000,
      cashExpenses: 3_000,
      nonCashExpenses: 0,
      hasIncompleteCost: false,
    });

    expect(summary.netSales).toBe(90_000);
    expect(summary.salesNet).toBe(85_000);
    expect(summary.grossProfit).toBe(45_000);
    expect(summary.averageTransaction).toBe(30_000);
    expect(summary.cashNet).toBe(55_000);
    expect(summary.nonCashNet).toBe(27_000);
  });

  test('average rounds half up and is zero without transactions', () => {
    const base = {
      grossSales: 10,
      discount: 0,
      returns: 0,
      cogs: 0,
      expenses: 0,
      cashSales: 10,
      nonCashSales: 0,
      cashRefunds: 0,
      nonCashRefunds: 0,
      cashExpenses: 0,
      nonCashExpenses: 0,
      hasIncompleteCost: true,
    };

    expect(computeReportSummary({ ...base, transactionCount: 3 }).averageTransaction).toBe(3);
    expect(computeReportSummary({ ...base, transactionCount: 0 }).averageTransaction).toBe(0);
    expect(computeReportSummary({ ...base, transactionCount: 0 }).hasIncompleteCost).toBe(true);
  });
});

describe('finance schemas', () => {
  test('expense rejects zero, future date, and long note', () => {
    const schema = expenseCommandSchemaFor(clock);
    expect(
      schema.safeParse({
        businessDate: '2026-12-05',
        categoryId: 'cat',
        amount: 0,
        paymentMethod: 'cash',
        note: null,
      }).success,
    ).toBe(false);

    expect(
      schema.safeParse({
        businessDate: '2027-01-01',
        categoryId: 'cat',
        amount: 1,
        paymentMethod: 'cash',
        note: null,
      }).success,
    ).toBe(false);

    expect(
      schema.safeParse({
        businessDate: '2026-12-05',
        categoryId: 'cat',
        amount: 1,
        paymentMethod: 'cash',
        note: 'x'.repeat(201),
      }).success,
    ).toBe(false);
  });

  test('expense category trims and limits name', () => {
    const parsed = expenseCategoryCommandSchema.safeParse({ name: '  Listrik  ' });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.name).toBe('Listrik');
    expect(expenseCategoryCommandSchema.safeParse({ name: '   ' }).success).toBe(false);
  });
});

describe('money formatting', () => {
  test('negative zero formats as Rp0', () => {
    expect(formatIDRValue(-0)).toBe('Rp0');
    expect(formatIDRValue(0)).toBe('Rp0');
    expect(formatIDRValue(-1000)).toBe('-Rp1.000');
  });
});

describe('close recap text', () => {
  test('includes cash components, stale status, and note', () => {
    const text = buildCloseRecapText(
      {
        id: 'close-1',
        businessDate: '2026-12-05',
        openingCash: 100_000,
        cashSales: 50_000,
        nonCashSales: 25_000,
        cashRefunds: 5_000,
        nonCashRefunds: 2_000,
        cashExpenses: 10_000,
        nonCashExpenses: 1_000,
        expectedCash: 135_000,
        actualCash: 134_000,
        difference: -1_000,
        note: 'Cek ulang',
        closedAt: '2026-12-05T13:00:00.000Z',
        updatedAt: '2026-12-05T13:00:00.000Z',
        isStale: true,
      },
      { name: 'Toko Ravi', address: 'Jl. Merdeka', phone: '0812' },
    );

    expect(text).toContain('Toko Ravi');
    expect(text).toContain('REKAP TUTUP BUKU');
    expect(text).toContain('Kas seharusnya');
    expect(text).toContain('Perlu tutup ulang');
    expect(text).toContain('Cek ulang');
  });
});
