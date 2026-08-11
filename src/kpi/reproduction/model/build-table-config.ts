import { createDateMetricTableConfig } from "@/shared/reporting/date-metric-table-config";
import type { ReportTableConfig } from "@/shared/reporting/table-config";
import type { ReproductionDashboardModel } from "./types";

const PERIOD_TOTAL_COLUMN_ID = "period_total";

export function buildReproductionTableConfig(model: ReproductionDashboardModel): ReportTableConfig {
  const config = createDateMetricTableConfig({
    tableId: `dairy-reproduction-${model.farm}`,
    loadingCopy: "Загружаем данные Воспроизводства стада...",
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
        [PERIOD_TOTAL_COLUMN_ID]: row.unit === "%" ? "average" : "sum",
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
