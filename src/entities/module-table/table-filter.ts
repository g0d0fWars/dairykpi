import type { ReportTableRow, ReportTableValue } from "@/shared/reporting/table-config";

export type FilterType = "=" | "<" | "<=" | ">" | ">=" | "!=" | "like";

export type TableFilterState = {
  rowId: string;
  type: FilterType;
  value: string;
};

export type TableFilterRowOption = {
  id: string;
  label: string;
  level: 0 | 1 | 2;
};

export const FILTER_TYPES: Array<{ value: FilterType; label: string }> = [
  { value: "like", label: "содержит" },
  { value: "=", label: "=" },
  { value: "!=", label: "!=" },
  { value: "<", label: "<" },
  { value: "<=", label: "<=" },
  { value: ">", label: ">" },
  { value: ">=", label: ">=" },
];

export function createEmptyTableFilter(rowId = ""): TableFilterState {
  return {
    rowId,
    type: "like",
    value: "",
  };
}

export function getSelectedRowIdForOptions(rowId: string, availableRowIds: readonly string[]) {
  return availableRowIds.includes(rowId) ? rowId : "";
}

function formatComparableValue(value: ReportTableValue | undefined) {
  return value == null ? "" : String(value).toLocaleLowerCase("ru-RU");
}

function getRowComparableValues(row: ReportTableRow) {
  return [row.label, row.unit, ...Object.values(row.values)];
}

function matchesText(row: ReportTableRow, searchValue: string) {
  const normalizedSearchValue = searchValue.toLocaleLowerCase("ru-RU");

  return getRowComparableValues(row).some((value) =>
    formatComparableValue(value).includes(normalizedSearchValue),
  );
}

function compareNumber(value: number, filterType: Exclude<FilterType, "like">, target: number) {
  switch (filterType) {
    case "=":
      return value === target;
    case "!=":
      return value !== target;
    case "<":
      return value < target;
    case "<=":
      return value <= target;
    case ">":
      return value > target;
    case ">=":
      return value >= target;
  }
}

function matchesNumber(
  row: ReportTableRow,
  filterType: Exclude<FilterType, "like">,
  value: string,
) {
  const normalizedValue = Number(value.replace(",", "."));

  if (Number.isNaN(normalizedValue)) {
    return false;
  }

  return Object.values(row.values).some((rowValue) => {
    if (typeof rowValue !== "number") {
      return false;
    }

    return compareNumber(rowValue, filterType, normalizedValue);
  });
}

export function doesReportTableValueMatchFilter(
  cellValue: ReportTableValue | undefined,
  filter: Pick<TableFilterState, "type" | "value">,
) {
  const value = filter.value.trim();

  if (!value) {
    return true;
  }

  if (filter.type === "like") {
    return formatComparableValue(cellValue).includes(value.toLocaleLowerCase("ru-RU"));
  }

  const normalizedValue = Number(value.replace(",", "."));

  if (Number.isNaN(normalizedValue) || typeof cellValue !== "number") {
    return false;
  }

  return compareNumber(cellValue, filter.type, normalizedValue);
}

export function doesReportTableRowMatchFilter(row: ReportTableRow, filter: TableFilterState) {
  if (filter.rowId) {
    return true;
  }

  const value = filter.value.trim();

  if (!value) {
    return true;
  }

  if (filter.type === "like") {
    return matchesText(row, value);
  }

  return matchesNumber(row, filter.type, value);
}
