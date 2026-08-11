import type { ReportTableConfig } from "@/shared/reporting/table-config";
import { createDateMetricTableConfig } from "@/shared/reporting/date-metric-table-config";
import type { MilkBalanceQueryFilters } from "../api/fetch-milk-balance-records";
import type { MilkSalesDashboardModel } from "./types";

const MILK_BALANCE_QUERY_KEY_PREFIX = ["milk-sales", "milk-balance"] as const;
const PERIOD_TOTAL_COLUMN_ID = "period_total";

function isPeriodSumRow(key: string) {
  return key === "total-weight" || key === "premium-weight" || key.startsWith("sort-");
}

export function buildMilkBalanceQueryKey(filters: MilkBalanceQueryFilters) {
  return [
    ...MILK_BALANCE_QUERY_KEY_PREFIX,
    filters.farm,
    filters.dateFrom,
    filters.dateTo,
  ] as const;
}

export function buildMilkSalesTableConfig(model: MilkSalesDashboardModel): ReportTableConfig {
  const config = createDateMetricTableConfig({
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
      valueCalculationKinds: {
        [PERIOD_TOTAL_COLUMN_ID]: isPeriodSumRow(row.key) ? "sum" : "average",
      },
      values: {
        ...row.values,
        [PERIOD_TOTAL_COLUMN_ID]: row.periodTotal ?? null,
      },
    })),
  });

  return {
    ...config,
    columns: [
      ...config.columns,
      {
        id: PERIOD_TOTAL_COLUMN_ID,
        title: "Итого за период",
        kind: "value",
        align: "right",
        widthPolicy: "summary",
      },
    ],
  };
}
