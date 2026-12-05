import type { Clock } from '@/core/domain/clock';
import { isValidBusinessDate, nowBusinessDate } from '@/core/domain/date';
import type { BusinessDate } from '@/core/domain/date';
import { ConflictError, NotFoundError, ValidationError } from '@/core/domain/errors';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { validateCommand } from '@/core/domain/validation';
import { getSetting, setSetting, touchDataChanged } from '@/db/settings';
import { runInTransaction } from '@/db/transaction';
import type { AppDeps, Executor } from '@/db/types';
import {
  calculateDifference,
  calculateExpectedCash,
  canCloseDate,
  isCloseStale,
} from '../domain/daily-close';
import {
  findDailyClose,
  findLatestCloseBefore,
  findLatestCloseDate,
  getCloseCashComponents,
  listCloseDates,
  getLatestMutationAtForDate,
  hasDailyClose,
  upsertDailyClose,
} from '../repositories/daily-close.repository';
import { dailyCloseCommandSchema } from '../schemas/daily-close.schema';
import type {
  CloseFormData,
  DailyCloseInput,
  DailyCloseRecap,
  DailyCloseResult,
} from '../types';

export type { CloseFormData, DailyCloseInput, DailyCloseResult };

export function getCloseFormData(
  db: Executor,
  date: string,
  _clock: Clock,
): Result<CloseFormData> {
  if (!isValidBusinessDate(date)) {
    return err(new ValidationError({ date: 'Tanggal tidak valid.' }));
  }

  const businessDate = date as BusinessDate;
  const existing = findDailyClose(db, businessDate);
  const previous = findLatestCloseBefore(db, businessDate);
  const components = getCloseCashComponents(db, businessDate);

  const openingCash = existing?.openingCash ?? previous?.actualCash ?? 0;
  const expectedCash = calculateExpectedCash({
    openingCash,
    cashSales: components.cashSales,
    cashRefunds: components.cashRefunds,
    cashExpenses: components.cashExpenses,
  });

  return ok({
    businessDate,
    existing,
    lastClosedDate: findLatestCloseDate(db),
    openingCash,
    actualCash: existing?.actualCash ?? null,
    note: existing?.note ?? null,
    components,
    expectedCash,
    isStale: existing
      ? isCloseStale(existing.closedAt, getLatestMutationAtForDate(db, businessDate))
      : false,
  });
}

export function saveDailyClose(
  deps: AppDeps,
  input: DailyCloseInput,
): Result<DailyCloseResult> {
  const parsed = validateCommand(dailyCloseCommandSchema, input);
  if (!parsed.ok) return parsed;

  const command = parsed.value;
  const now = deps.clock.now().toISOString();

  return runInTransaction(deps.db, (tx) => {
    const existing = findDailyClose(tx, command.businessDate);
    const lastClosedDate = findLatestCloseDate(tx);

    if (
      !canCloseDate({
        date: command.businessDate as BusinessDate,
        today: nowBusinessDate(deps.clock),
        lastClosedDate,
        hasSnapshot: Boolean(existing),
      })
    ) {
      return err(
        new ConflictError(
          'CLOSE_DATE_INVALID',
          'Tanggal tidak bisa ditutup. Pilih hari ini atau tanggal setelah tutup buku terakhir.',
        ),
      );
    }

    const components = getCloseCashComponents(tx, command.businessDate);
    const expectedCash = calculateExpectedCash({
      openingCash: command.openingCash,
      cashSales: components.cashSales,
      cashRefunds: components.cashRefunds,
      cashExpenses: components.cashExpenses,
    });

    if (expectedCash < 0) {
      return err(
        new ConflictError(
          'CLOSE_EXPECTED_NEGATIVE',
          'Kas seharusnya negatif. Periksa kas awal dan pengeluaran.',
        ),
      );
    }

    const difference = calculateDifference(command.actualCash, expectedCash);
    const row = {
      id: existing?.id ?? deps.ids.newId(),
      businessDate: command.businessDate,
      openingCash: command.openingCash,
      cashSales: components.cashSales,
      nonCashSales: components.nonCashSales,
      cashRefunds: components.cashRefunds,
      nonCashRefunds: components.nonCashRefunds,
      cashExpenses: components.cashExpenses,
      nonCashExpenses: components.nonCashExpenses,
      expectedCash,
      actualCash: command.actualCash,
      difference,
      note: command.note,
      closedAt: now,
      updatedAt: now,
    };

    upsertDailyClose(tx, row);

    const storedLastClosed = getSetting<BusinessDate>(tx, 'last_closed_business_date');
    if (
      lastClosedDate === null ||
      command.businessDate > lastClosedDate ||
      storedLastClosed === null ||
      (command.businessDate as BusinessDate) > storedLastClosed
    ) {
      setSetting(tx, 'last_closed_business_date', command.businessDate, now);
    }

    touchDataChanged(tx, now);

    return ok({
      businessDate: command.businessDate,
      expectedCash,
      difference,
    });
  });
}

export function listClosedDates(db: Executor): string[] {
  return listCloseDates(db);
}

export function hasCloseForDate(db: Executor, date: string): boolean {
  if (!isValidBusinessDate(date)) return false;
  return hasDailyClose(db, date);
}

export function getDailyCloseRecap(
  db: Executor,
  date: string,
): Result<DailyCloseRecap> {
  if (!isValidBusinessDate(date)) {
    return err(new ValidationError({ date: 'Tanggal tidak valid.' }));
  }

  const row = findDailyClose(db, date);
  if (!row) {
    return err(new NotFoundError('CLOSE_NOT_FOUND', 'Tutup buku tidak ditemukan.'));
  }

  return ok({
    ...row,
    isStale: isCloseStale(row.closedAt, getLatestMutationAtForDate(db, date)),
  });
}
