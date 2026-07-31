import type { ReportTableConfig } from "@/shared/reporting/table-config";
import { createDateMetricTableConfig } from "@/shared/reporting/date-metric-table-config";
import type { HealthDashboardModel } from "./types";

export function buildHealthTableConfig(model: HealthDashboardModel): ReportTableConfig {
  return createDateMetricTableConfig({
    tableId: `dairy-health-${model.farm}`,
    loadingCopy: "Загружаем данные Здоровья стада...",
    emptyTitle: model.emptyTitle,
    emptyDescription: "Секция готова, но по выбранному МТК или диапазону в API пока нет записей.",
    hasData: model.hasData,
    dateColumns: model.dateColumns,
    rows: model.rows.map((row) => ({
      id: row.key,
      label: row.label,
      unit: row.unit,
      level: row.level,
      tone: row.level === 0 ? "section" : "default",
      values: row.values,
    })),
  });
}
