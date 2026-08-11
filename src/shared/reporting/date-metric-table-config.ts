import type {
  ReportTableConfig,
  ReportTableEditableValueConfig,
  ReportTableEditableValueMetadata,
  ReportTableRollingValueDependency,
  ReportTableRow,
  ReportTableValue,
  ReportTableValueCalculationKind,
  RowTone,
} from "./table-config";

export type DateMetricTableConfigRow = {
  id: string;
  label: string;
  unit: string;
  level: ReportTableRow["level"];
  tone: RowTone;
  areValuesEditable?: boolean;
  editableValueMetadata?: Record<string, ReportTableEditableValueMetadata>;
  rollingValueDependencies?: Record<string, ReportTableRollingValueDependency>;
  valueCalculationKinds?: Record<string, ReportTableValueCalculationKind>;
  values: Record<string, ReportTableValue>;
};

export function formatDateMetricColumnTitle(dateColumn: string) {
  const dateMatch = dateColumn.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!dateMatch) {
    return dateColumn;
  }

  return `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`;
}

export function createDateMetricTableConfig({
  tableId,
  loadingCopy,
  emptyTitle,
  emptyDescription,
  editableValue,
  enableRowReorder,
  indentSize,
  hasData,
  dateColumns,
  rows,
}: {
  tableId: string;
  loadingCopy: string;
  emptyTitle: string | null;
  emptyDescription?: string | null;
  editableValue?: ReportTableEditableValueConfig;
  enableRowReorder?: boolean;
  indentSize?: number;
  hasData: boolean;
  dateColumns: readonly string[];
  rows: readonly DateMetricTableConfigRow[];
}): ReportTableConfig {
  return {
    tableId,
    loadingCopy,
    emptyTitle,
    emptyDescription,
    editableValue,
    enableRowReorder,
    indentSize,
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
      ...dateColumns.map((dateColumn) => ({
        id: dateColumn,
        title: formatDateMetricColumnTitle(dateColumn),
        kind: "value" as const,
        align: "right" as const,
        widthPolicy: "metric" as const,
      })),
    ],
    rows: hasData ? [...rows] : [],
  };
}
