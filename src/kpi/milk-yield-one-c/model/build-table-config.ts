import type { ReportTableConfig } from "@/shared/reporting/table-config";
import { createDateMetricTableConfig } from "@/shared/reporting/date-metric-table-config";
import type { MilkYieldOneCDashboardModel, MilkYieldOneCRowVariant } from "./types";

function toRowTone(variant: MilkYieldOneCRowVariant) {
  return variant === "highlight" ? "highlight" : "default";
}

export function buildMilkYieldOneCTableConfig(
  model: MilkYieldOneCDashboardModel,
): ReportTableConfig {
  return createDateMetricTableConfig({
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
      values: row.values,
    })),
  });
}
