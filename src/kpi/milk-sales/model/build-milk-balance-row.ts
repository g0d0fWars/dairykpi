import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateValueRecord } from "@/shared/reporting/date-value-record";
import type { MilkBalanceApiRecord } from "../api/fetch-milk-balance-records";
import type { MilkSalesTableRow } from "./types";

function roundMilkBalance(value: number) {
  return Math.round(value);
}

export function isPremiumSortGroup(sortGroup: string) {
  return sortGroup.toLowerCase().includes("высш");
}

export function buildMilkBalanceAmountByDate(records: readonly MilkBalanceApiRecord[]) {
  return new Map(
    records
      .filter((record) => record.amount != null)
      .map((record) => [normalizeApiDate(record.date), roundMilkBalance(record.amount as number)]),
  );
}

function buildMilkBalanceValues({
  dateColumns,
  milkBalanceAmountByDate,
}: {
  dateColumns: readonly string[];
  milkBalanceAmountByDate: ReadonlyMap<string, number>;
}) {
  return buildDateValueRecord(
    dateColumns,
    (dateColumn) => milkBalanceAmountByDate.get(dateColumn) ?? null,
  );
}

export function buildMilkBalanceRow({
  dateColumns,
  milkBalanceRecords,
}: {
  calculationDateFrom: string;
  dateColumns: readonly string[];
  milkForCalvesRecords: readonly unknown[];
  milkYieldOneCRecords: readonly unknown[];
  milkBalanceRecords: readonly MilkBalanceApiRecord[];
  recordsByDate: ReadonlyMap<string, readonly unknown[]>;
  reproductionRecords: readonly unknown[];
}): MilkSalesTableRow {
  const milkBalanceAmountByDate = buildMilkBalanceAmountByDate(milkBalanceRecords);

  return {
    key: "milk-balance",
    label: "Остаток молока",
    unit: "кг",
    level: 0,
    variant: "section",
    values: buildMilkBalanceValues({
      dateColumns,
      milkBalanceAmountByDate,
    }),
  };
}
