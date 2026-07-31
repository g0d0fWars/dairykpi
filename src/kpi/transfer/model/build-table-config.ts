import { createDateMetricTableConfig } from "@/shared/reporting/date-metric-table-config";
import type { ReportTableConfig } from "@/shared/reporting/table-config";
import type { TransferDashboardModel } from "./types";

export function buildTransferTableConfig(model: TransferDashboardModel): ReportTableConfig {
  return createDateMetricTableConfig({
    tableId: `dairy-transfer-${model.farm}`,
    loadingCopy: "Загружаем данные трансфера...",
    emptyTitle: model.emptyTitle,
    emptyDescription: "Секция готова, но по выбранному МТК или диапазону в API пока нет записей.",
    hasData: model.hasData,
    dateColumns: model.dateColumns,
    rows: model.rows.map((row) => ({
      id: row.key,
      label: row.label,
      unit: row.unit,
      level: row.level,
      tone: "default",
      values: row.values,
    })),
  });
}
