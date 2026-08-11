import type { ReportTableColumn, ReportTableConfig } from "@/shared/reporting/table-config";
import { commitEditableValue, integerNumberEditor, isEditableValueCell } from "./editable-value";
import { formatMetricCell } from "./format-metric-cell";
import { getMetricCellTooltip } from "./format-metric-value";
import { getIndent, getLabelToneClassName, getRowToneClassName } from "./formatters";
import { recalculateRollingEditableValues } from "./rolling-values";
import { getColumnSizing } from "./sizing";
import {
  doesReportTableRowMatchFilter,
  doesReportTableValueMatchFilter,
  type TableFilterState,
} from "./table-filter";
import type { TabulatorEditedCellComponent, TabulatorRowData } from "./tabulator-types";

const ROW_TONE_CLASSES = [
  "report-table-row-section",
  "report-table-row-emphasis",
  "report-table-row-highlight",
];
const STATIC_COLUMN_HEADER_OPTIONS = {
  headerSort: false,
} as const;
const VALUE_COLUMN_HEADER_OPTIONS = {
  headerSort: false,
} as const;
const DATE_COLUMN_ID_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

type CreateTabulatorOptionsInput = {
  tableFilter?: TableFilterState;
};

function buildTabulatorRows(
  config: ReportTableConfig,
  { tableFilter }: CreateTabulatorOptionsInput = {},
): TabulatorRowData[] {
  const indentSize = config.indentSize ?? 18;

  return config.rows
    .filter((row) => !tableFilter || doesReportTableRowMatchFilter(row, tableFilter))
    .map((row) => ({
      __rowId: row.id,
      label: row.label,
      unit: row.unit,
      __level: row.level,
      __tone: row.tone,
      __indentSize: indentSize,
      __areValuesEditable: Boolean(row.areValuesEditable),
      __editableValueMetadata: row.editableValueMetadata,
      __rollingValueDependencies: row.rollingValueDependencies,
      __valueCalculationKinds: row.valueCalculationKinds,
      ...row.values,
    }));
}

function shouldKeepTableColumn(
  column: ReportTableColumn,
  config: ReportTableConfig,
  tableFilter: TableFilterState | undefined,
) {
  if (column.kind !== "value" || !tableFilter?.rowId || !tableFilter.value.trim()) {
    return true;
  }

  const selectedRow = config.rows.find((row) => row.id === tableFilter.rowId);

  if (!selectedRow) {
    return true;
  }

  return doesReportTableValueMatchFilter(selectedRow.values[column.id], tableFilter);
}

function isIntegerEditableValueCell(config: ReportTableConfig) {
  return config.editableValue?.kind === "integer" ? isEditableValueCell : false;
}

function getEditableValueEditor(config: ReportTableConfig) {
  return config.editableValue?.kind === "integer" ? integerNumberEditor : false;
}

function notifyEditableValueError(config: ReportTableConfig, error: unknown) {
  config.editableValue?.onError?.({
    error,
    message: config.editableValue.errorMessage ?? "Не удалось сохранить значение.",
  });
}

function buildEditableValueColumnOptions(
  config: ReportTableConfig,
  columnId: string,
  valueColumnIds: readonly string[],
) {
  if (!config.editableValue) {
    return {};
  }

  return {
    editable: isIntegerEditableValueCell(config),
    editor: getEditableValueEditor(config),
    cellEdited: (cell: TabulatorEditedCellComponent) => {
      void commitEditableValue(config, cell, columnId)
        .then(() => {
          recalculateRollingEditableValues(cell, columnId, valueColumnIds);
        })
        .catch((error: unknown) => {
          notifyEditableValueError(config, error);
        });
    },
  };
}

export function createTabulatorOptions(
  config: ReportTableConfig,
  input: CreateTabulatorOptionsInput = {},
) {
  const rowReorderOptions = config.enableRowReorder
    ? {
        movableRows: true,
        rowHeader: {
          formatter: "handle",
          headerSort: false,
          minWidth: 30,
          resizable: false,
          rowHandle: true,
          width: 30,
        },
      }
    : {};
  const valueColumnIds = config.columns
    .filter((column) => column.kind === "value")
    .map((column) => column.id);
  const dateColumnIds = valueColumnIds.filter((columnId) => DATE_COLUMN_ID_PATTERN.test(columnId));
  const periodDateFrom = dateColumnIds[0];
  const periodDateTo = dateColumnIds.at(-1);

  return {
    data: buildTabulatorRows(config, input),
    layout: "fitDataFill",
    reactiveData: false,
    headerVisible: true,
    ...rowReorderOptions,
    placeholder: config.emptyTitle ?? "Нет данных",
    rowFormatter: (row: { getData: () => TabulatorRowData; getElement: () => HTMLElement }) => {
      const data = row.getData();
      const element = row.getElement();

      const toneClasses = getRowToneClassName(data.__tone).split(" ").filter(Boolean);

      element.classList.remove(...ROW_TONE_CLASSES);
      if (toneClasses.length > 0) {
        element.classList.add(...toneClasses);
      }
    },
    columns: config.columns
      .filter((column) => shouldKeepTableColumn(column, config, input.tableFilter))
      .map((column) => {
        const sizing = getColumnSizing(column.widthPolicy);

        if (column.kind === "label") {
          return {
            title: column.title,
            field: "label",
            frozen: column.frozen,
            variableHeight: true,
            cssClass: "report-table-label-cell",
            hozAlign: column.align,
            ...STATIC_COLUMN_HEADER_OPTIONS,
            ...sizing,
            formatter: (cell: { getValue: () => string; getData: () => TabulatorRowData }) => {
              const data = cell.getData();
              const element = document.createElement("div");

              element.style.paddingLeft = getIndent(data.__level, data.__indentSize);
              element.style.whiteSpace = "normal";
              element.style.lineHeight = "1.35";
              element.className = getLabelToneClassName(data.__tone);
              element.textContent = cell.getValue();

              return element;
            },
          };
        }

        if (column.kind === "unit") {
          return {
            title: column.title,
            field: "unit",
            frozen: column.frozen,
            hozAlign: column.align ?? "center",
            ...STATIC_COLUMN_HEADER_OPTIONS,
            ...sizing,
          };
        }

        return {
          title: column.title,
          field: column.id,
          frozen: column.frozen,
          hozAlign: column.align ?? "right",
          ...VALUE_COLUMN_HEADER_OPTIONS,
          ...sizing,
          ...buildEditableValueColumnOptions(config, column.id, valueColumnIds),
          formatter: (cell: {
            getData: () => TabulatorRowData;
            getElement: () => HTMLElement;
            getValue: () => string | number | null | undefined;
          }) => {
            const value = cell.getValue();
            const calculationKind = cell.getData().__valueCalculationKinds?.[column.id];
            const tooltipContext = DATE_COLUMN_ID_PATTERN.test(column.id)
              ? { date: column.id }
              : { dateFrom: periodDateFrom, dateTo: periodDateTo };
            cell.getElement().title = getMetricCellTooltip(value, calculationKind, tooltipContext);
            return formatMetricCell(value, calculationKind);
          },
        };
      }),
  };
}
