import { createDateMetricTableConfig } from "@/shared/reporting/date-metric-table-config";
import type { ReportTableConfig } from "@/shared/reporting/table-config";
import type { MilkYieldOneCDashboardModel, MilkYieldOneCRowVariant } from "./types";

function toRowTone(variant: MilkYieldOneCRowVariant) {
  return variant === "highlight" ? "highlight" : "default";
}

const PERIOD_TOTAL_COLUMN_ID = "period_total";

export function buildMilkYieldOneCTableConfig(
  model: MilkYieldOneCDashboardModel,
): ReportTableConfig {
  const config = createDateMetricTableConfig({
    tableId: `dairy-milk-yield-one-c-${model.farm}`,
    loadingCopy: "Загружаем данные Надоя из 1С...",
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
      tone: toRowTone(row.variant),
      valueCalculationKinds: {
        [PERIOD_TOTAL_COLUMN_ID]:
          row.key === "per_milk_cow" || row.key === "per_forage_cow" ? "weighted-average" : "sum",
      },
      values: {
        ...row.values,
        [PERIOD_TOTAL_COLUMN_ID]: row.periodTotal,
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
