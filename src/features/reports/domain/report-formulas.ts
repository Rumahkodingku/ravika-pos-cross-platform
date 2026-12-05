import { roundHalfUp } from '@/core/domain/money';

export type ReportSummaryInput = {
  grossSales: number;
  discount: number;
  returns: number;
  cogs: number;
  expenses: number;
  transactionCount: number;
  cashSales: number;
  nonCashSales: number;
  cashRefunds: number;
  nonCashRefunds: number;
  cashExpenses: number;
  nonCashExpenses: number;
  hasIncompleteCost: boolean;
};

export type ReportSummary = Omit<ReportSummaryInput, 'grossSales'> & {
  grossSales: number;
  netSales: number;
  salesNet: number;
  grossProfit: number;
  averageTransaction: number;
  cashNet: number;
  nonCashNet: number;
};

export function computeReportSummary(input: ReportSummaryInput): ReportSummary {
  const netSales = input.grossSales - input.discount;
  const salesNet = netSales - input.returns;
  const grossProfit = salesNet - input.cogs;

  return {
    ...input,
    netSales,
    salesNet,
    grossProfit,
    averageTransaction:
      input.transactionCount > 0 ? roundHalfUp(netSales / input.transactionCount) : 0,
    cashNet: input.cashSales - input.cashRefunds - input.cashExpenses,
    nonCashNet: input.nonCashSales - input.nonCashRefunds - input.nonCashExpenses,
  };
}
