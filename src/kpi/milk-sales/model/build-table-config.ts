import type { ReportTableConfig } from "@/shared/reporting/table-config";
import type { MilkSalesDashboardModel } from "./types";

export function buildMilkSalesTableConfig(
  model: MilkSalesDashboardModel,
): ReportTableConfig {
  return {
    persistenceId: `dairy-milk-sales-${model.farm}`,
    loadingCopy: "Загружаем данные Реализации молока...",
    emptyTitle: model.emptyTitle,
    emptyDescription:
      "Секция готова, но по выбранному МТК или диапазону в API пока нет записей.",
    indentSize: 24,
    columns: [
      {
        id: "label",
        title: "Показатели",
        kind: "label",
        frozen: true,
        widthPolicy: "label",
      },
      {
        id: "unit",
        title: "Ед.изм",
        kind: "unit",
        frozen: true,
        widthPolicy: "unit",
      },
      ...model.dateColumns.map((dateColumn) => ({
        id: dateColumn,
        title: dateColumn,
        kind: "value" as const,
        align: "right" as const,
        widthPolicy: "metric" as const,
      })),
    ],
    rows: model.hasData
      ? model.rows.map((row) => ({
          id: row.key,
          label: row.label,
          unit: row.unit,
          level: row.level,
          tone: row.variant === "section" ? "section" : "default",
          values: row.values,
        }))
      : [],
  };
}
