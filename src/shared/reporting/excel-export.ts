import * as XLSX from "xlsx";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { ReportTableConfig, ReportTableValue } from "./table-config";

export type ExcelExportContext = Pick<
  DashboardFilters,
  "farm" | "dateFrom" | "dateTo"
>;

export type ExcelExportSheet = {
  sheetName: string;
  table: ReportTableConfig;
};

export type WorksheetCellValue = ReportTableValue;
export type WorksheetRow = WorksheetCellValue[];

const INVALID_WORKSHEET_NAME_CHARACTERS = /[\\/?*[\]:]/g;
const MAX_WORKSHEET_NAME_LENGTH = 31;

export function sanitizeExcelWorksheetName(name: string) {
  const nameWithoutInvalidCharacters = name
    .replace(INVALID_WORKSHEET_NAME_CHARACTERS, "")
    .trim();

  if (nameWithoutInvalidCharacters.length === 0) {
    return "Sheet";
  }

  const sanitized = name
    .replace(INVALID_WORKSHEET_NAME_CHARACTERS, "_")
    .trim()
    .slice(0, MAX_WORKSHEET_NAME_LENGTH);

  return sanitized;
}

export function buildExcelFileName(context: ExcelExportContext) {
  const farmSlug = context.farm
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[\\/:*?"<>|]/g, "_");

  return `dairy-dashboard_${farmSlug}_${context.dateFrom}_${context.dateTo}.xlsx`;
}

export function buildReportTableWorksheetRows({
  table,
  context,
}: {
  table: ReportTableConfig;
  context: ExcelExportContext;
}): WorksheetRow[] {
  const valueColumns = table.columns.filter((column) => column.kind === "value");
  const indentSize = table.indentSize ?? 2;

  return [
    ["Farm", context.farm, "Period", `${context.dateFrom} - ${context.dateTo}`],
    [],
    table.columns.map((column) => column.title),
    ...table.rows.map((row) => [
      `${" ".repeat(row.level * indentSize)}${row.label}`,
      row.unit,
      ...valueColumns.map((column) => row.values[column.id] ?? null),
    ]),
  ];
}

function getUniqueWorksheetName(name: string, usedNames: Set<string>) {
  const baseName = sanitizeExcelWorksheetName(name);
  let candidate = baseName;
  let index = 2;

  while (usedNames.has(candidate)) {
    const suffix = ` (${index})`;
    candidate = `${baseName.slice(
      0,
      MAX_WORKSHEET_NAME_LENGTH - suffix.length,
    )}${suffix}`;
    index += 1;
  }

  usedNames.add(candidate);
  return candidate;
}

export function downloadReportTablesWorkbook({
  sheets,
  context,
}: {
  sheets: ExcelExportSheet[];
  context: ExcelExportContext;
}) {
  const workbook = XLSX.utils.book_new();
  const usedSheetNames = new Set<string>();

  for (const sheet of sheets) {
    const rows = buildReportTableWorksheetRows({
      table: sheet.table,
      context,
    });
    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      getUniqueWorksheetName(sheet.sheetName, usedSheetNames),
    );
  }

  XLSX.writeFile(workbook, buildExcelFileName(context));
}
