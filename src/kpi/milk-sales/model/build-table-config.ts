import type { ReportTableConfig } from "@/shared/reporting/table-config";
import { createDateMetricTableConfig } from "@/shared/reporting/date-metric-table-config";
import type { MilkBalanceQueryFilters } from "../api/fetch-milk-balance-records";
import type { MilkSalesDashboardModel } from "./types";

const MILK_BALANCE_QUERY_KEY_PREFIX = ["milk-sales", "milk-balance"] as const;

export function buildMilkBalanceQueryKey(filters: MilkBalanceQueryFilters) {
  return [
    ...MILK_BALANCE_QUERY_KEY_PREFIX,
    filters.farm,
    filters.dateFrom,
    filters.dateTo,
  ] as const;
}

export function buildMilkSalesTableConfig(model: MilkSalesDashboardModel): ReportTableConfig {
  return createDateMetricTableConfig({
    tableId: `dairy-milk-sales-${model.farm}`,
    loadingCopy: "Загружаем данные Реализации молока...",
    emptyTitle: model.emptyTitle,
    emptyDescription: "Секция готова, но по выбранному МТК или диапазону в API пока нет записей.",
    indentSize: 24,
    hasData: model.hasData,
    dateColumns: model.dateColumns,
    rows: model.rows.map((row) => ({
      id: row.key,
      label: row.label,
      unit: row.unit,
      level: row.level,
      tone: row.variant === "section" ? "section" : "default",
      areValuesEditable: false,
      editableValueMetadata: row.editableValueMetadata,
      rollingValueDependencies: row.rollingValueDependencies,
      values: row.values,
    })),
  });
}
