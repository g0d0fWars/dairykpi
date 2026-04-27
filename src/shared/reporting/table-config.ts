export type RowTone = "default" | "section" | "emphasis" | "highlight";
export type ColumnWidthPolicy = "label" | "unit" | "metric";
export type ReportTableValue = number | string | null;

export type ReportTableColumn = {
  id: string;
  title: string;
  kind: "label" | "unit" | "value";
  frozen?: boolean;
  align?: "left" | "center" | "right";
  widthPolicy: ColumnWidthPolicy;
};

export type ReportTableRow = {
  id: string;
  label: string;
  unit: string;
  level: 0 | 1 | 2;
  tone: RowTone;
  values: Record<string, ReportTableValue>;
};

export type ReportTableConfig = {
  persistenceId: string;
  loadingCopy: string;
  emptyTitle: string | null;
  emptyDescription?: string | null;
  indentSize?: number;
  columns: ReportTableColumn[];
  rows: ReportTableRow[];
};
