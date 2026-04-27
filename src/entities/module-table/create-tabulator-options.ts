import {
  formatMetricValue,
  getIndent,
  getLabelToneClassName,
  getRowToneClassName,
} from "./formatters";
import { getColumnSizing } from "./sizing";
import type { ReportTableConfig, RowTone } from "@/shared/reporting/table-config";

type PersistenceOptions = {
  sort: boolean;
  filter: boolean;
  columns: readonly string[];
};

type TabulatorRowData = {
  label: string;
  unit: string;
  __level: 0 | 1 | 2;
  __tone: RowTone;
  __indentSize: number;
} & Record<string, string | number | null>;

const ROW_BACKGROUND_CLASSES = ["bg-white", "bg-[#ffe08a]"];

function buildTabulatorRows(config: ReportTableConfig): TabulatorRowData[] {
  const indentSize = config.indentSize ?? 18;

  return config.rows.map((row) => ({
    label: row.label,
    unit: row.unit,
    __level: row.level,
    __tone: row.tone,
    __indentSize: indentSize,
    ...row.values,
  }));
}

export function createTabulatorOptions(
  config: ReportTableConfig,
  persistence: PersistenceOptions,
) {
  return {
    data: buildTabulatorRows(config),
    layout: "fitDataStretch",
    reactiveData: false,
    headerVisible: true,
    placeholder: config.emptyTitle ?? "Нет данных",
    persistence,
    persistenceMode: "local",
    persistenceID: config.persistenceId,
    maxHeight: "560px",
    rowFormatter: (row: {
      getData: () => TabulatorRowData;
      getElement: () => HTMLElement;
    }) => {
      const data = row.getData();
      const element = row.getElement();

      element.classList.remove(...ROW_BACKGROUND_CLASSES);
      element.classList.add(...getRowToneClassName(data.__tone).split(" ").filter(Boolean));
    },
    columns: config.columns.map((column) => {
      const sizing = getColumnSizing(column.widthPolicy);

      if (column.kind === "label") {
        return {
          title: column.title,
          field: "label",
          frozen: column.frozen,
          variableHeight: true,
          cssClass: "report-table-label-cell",
          hozAlign: column.align,
          ...sizing,
          formatter: (cell: {
            getValue: () => string;
            getData: () => TabulatorRowData;
          }) => {
            const data = cell.getData();

            return `<div style="padding-left:${getIndent(data.__level, data.__indentSize)};white-space:normal;line-height:1.35" class="${getLabelToneClassName(data.__tone)}">${cell.getValue()}</div>`;
          },
        };
      }

      if (column.kind === "unit") {
        return {
          title: column.title,
          field: "unit",
          frozen: column.frozen,
          hozAlign: column.align ?? "center",
          ...sizing,
        };
      }

      return {
        title: column.title,
        field: column.id,
        frozen: column.frozen,
        hozAlign: column.align ?? "right",
        ...sizing,
        formatter: (cell: {
          getValue: () => string | number | null | undefined;
        }) => formatMetricValue(cell.getValue()),
      };
    }),
  };
}
