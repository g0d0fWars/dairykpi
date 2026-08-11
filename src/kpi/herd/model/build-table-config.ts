import { createDateMetricTableConfig } from "@/shared/reporting/date-metric-table-config";
import type { ReportTableConfig } from "@/shared/reporting/table-config";
import type { HerdDashboardModel } from "./types";

const PERIOD_AVERAGE_COLUMN_ID = "period_average";

export function buildHerdTableConfig(model: HerdDashboardModel): ReportTableConfig {
  const config = createDateMetricTableConfig({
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
      valueCalculationKinds: {
        [PERIOD_AVERAGE_COLUMN_ID]: "average",
      },
      values: {
        ...row.values,
        [PERIOD_AVERAGE_COLUMN_ID]: row.periodAverage,
      },
    })),
  });

  return {
    ...config,
    columns: [
      ...config.columns,
      {
        id: PERIOD_AVERAGE_COLUMN_ID,
        title: "Итого за период",
        kind: "value",
        align: "right",
        widthPolicy: "summary",
      },
    ],
  };
}
