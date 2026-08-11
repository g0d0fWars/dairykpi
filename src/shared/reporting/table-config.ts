export type RowTone = "default" | "section" | "emphasis" | "highlight";
export type ColumnWidthPolicy = "label" | "unit" | "metric" | "summary";
export type ReportTableValue = number | string | null;
export type ReportTableValueCalculationKind = "average" | "sum" | "weighted-average";
export type ReportTableEditableValueKind = "integer";

export type ReportTableRollingValueDependency = {
  previousColumnId: string;
  addend: number | null;
  subtrahend: number | null;
};

export type ReportTableEditableValueMetadata = {
  id: number | null;
};

export type ReportTableEditableValueCommit = ReportTableEditableValueMetadata & {
  columnId: string;
  value: number | null;
};

export type ReportTableEditableValueError = {
  error: unknown;
  message: string;
};

export type ReportTableEditableValueConfig = {
  kind: ReportTableEditableValueKind;
  errorMessage?: string;
  onCommit: (
    input: ReportTableEditableValueCommit,
  ) => Promise<ReportTableEditableValueMetadata | undefined>;
  onCommitted?: (input: ReportTableEditableValueCommit) => void;
  onError?: (input: ReportTableEditableValueError) => void;
};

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
  areValuesEditable?: boolean;
  editableValueMetadata?: Record<string, ReportTableEditableValueMetadata>;
  rollingValueDependencies?: Record<string, ReportTableRollingValueDependency>;
  valueCalculationKinds?: Record<string, ReportTableValueCalculationKind>;
  values: Record<string, ReportTableValue>;
};

export type ReportTableConfig = {
  tableId: string;
  loadingCopy: string;
  emptyTitle: string | null;
  emptyDescription?: string | null;
  editableValue?: ReportTableEditableValueConfig;
  enableRowReorder?: boolean;
  indentSize?: number;
  columns: ReportTableColumn[];
  rows: ReportTableRow[];
};
