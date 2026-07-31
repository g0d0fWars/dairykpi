import type { ReportTableConfig } from "@/shared/reporting/table-config";
import { createDateMetricTableConfig } from "@/shared/reporting/date-metric-table-config";
import type { HerdDashboardModel } from "./types";

export function buildHerdTableConfig(model: HerdDashboardModel): ReportTableConfig {
  return createDateMetricTableConfig({
    tableId: `dairy-herd-${model.farm}`,
    loadingCopy: "Загружаем данные Поголовья...",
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
