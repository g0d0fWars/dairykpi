import type { ReportTableConfig, RowTone } from "@/shared/reporting/table-config";
import { createDateMetricTableConfig } from "@/shared/reporting/date-metric-table-config";
import type { MilkYieldDashboardModel, MilkYieldRowVariant } from "./types";

function toRowTone(variant: MilkYieldRowVariant): RowTone {
  if (variant === "section") {
    return "section";
  }

  if (variant === "emphasis") {
    return "emphasis";
  }

  if (variant === "highlight") {
    return "highlight";
  }

  return "default";
}

export function buildMilkYieldTableConfig(model: MilkYieldDashboardModel): ReportTableConfig {
  return createDateMetricTableConfig({
    tableId: `dairy-milk-yield-${model.farm}`,
    loadingCopy: "Загружаем данные Надоя...",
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
      values: row.values,
    })),
  });
}
