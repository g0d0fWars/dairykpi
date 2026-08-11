import type {
  ReportTableEditableValueMetadata,
  ReportTableRollingValueDependency,
  ReportTableValueCalculationKind,
  RowTone,
} from "@/shared/reporting/table-config";

export type TabulatorRowData = {
  __rowId: string;
  label: string;
  unit: string;
  __level: 0 | 1 | 2;
  __tone: RowTone;
  __indentSize: number;
  __areValuesEditable: boolean;
  __editableValueMetadata?: Record<string, ReportTableEditableValueMetadata>;
  __rollingValueDependencies?: Record<string, ReportTableRollingValueDependency>;
  __valueCalculationKinds?: Record<string, ReportTableValueCalculationKind>;
} & Record<string, unknown>;

export type TabulatorCellComponent = {
  getData: () => TabulatorRowData;
  getValue: () => string | number | null | undefined;
};

export type TabulatorEditedCellComponent = TabulatorCellComponent & {
  getRow: () => {
    getData: () => TabulatorRowData;
    update: (data: Record<string, unknown>) => void;
  };
};

export type TabulatorEditorSuccess = (value: number | null) => void;
export type TabulatorEditorCancel = () => void;
