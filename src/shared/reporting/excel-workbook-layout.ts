import type {
  ExcelExportContext,
  ExcelExportSheet,
  ReportWorkbookLayout,
  ReportWorkbookTableBlock,
  WorksheetRow,
} from "./excel-types";

const INVALID_WORKSHEET_NAME_CHARACTERS = /[\\/?*[\]:]/g;
const MAX_WORKSHEET_NAME_LENGTH = 31;
const EXCEL_ROW_INDENT_SIZE = 2;
const MONTH_LABELS = [
  "янв",
  "фев",
  "мар",
  "апр",
  "май",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

export function sanitizeExcelWorksheetName(name: string) {
  const nameWithoutInvalidCharacters = name.replace(INVALID_WORKSHEET_NAME_CHARACTERS, "").trim();

  if (nameWithoutInvalidCharacters.length === 0) {
    return "Sheet";
  }

  return name
    .replace(INVALID_WORKSHEET_NAME_CHARACTERS, "_")
    .trim()
    .slice(0, MAX_WORKSHEET_NAME_LENGTH);
}

export function buildExcelFileName(context: ExcelExportContext) {
  const farmSlug = context.farm
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[\\/:*?"<>|]/g, "_");

  return `dairy-dashboard_${farmSlug}_${context.dateFrom}_${context.dateTo}.xlsx`;
}

function parseDateColumn(value: string) {
  const dateMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!dateMatch) {
    return null;
  }

  const year = dateMatch[1];
  const monthIndex = Number(dateMatch[2]) - 1;
  const day = Number(dateMatch[3]);
  const month = MONTH_LABELS[monthIndex];

  if (!year || !month || !Number.isInteger(day)) {
    return null;
  }

  return {
    dayMonth: `${day} ${month}`,
    year: `${year} г`,
  };
}

function formatDateHeader(columnId: string, fallbackTitle: string) {
  return parseDateColumn(columnId)?.dayMonth ?? fallbackTitle;
}

function formatDateYearHeader(columnId: string) {
  return parseDateColumn(columnId)?.year ?? "";
}

function createIndentedExcelLabel(label: string, level: number) {
  return `${" ".repeat(level * EXCEL_ROW_INDENT_SIZE)}${label}`;
}

function getExcelMetricValue(value: WorksheetRow[number] | undefined) {
  return value === 0 ? null : (value ?? null);
}

export function buildReportWorkbookLayout({
  sheets,
  context,
}: {
  sheets: ExcelExportSheet[];
  context: ExcelExportContext;
}): ReportWorkbookLayout {
  const rows: WorksheetRow[] = [];
  const blocks: ReportWorkbookTableBlock[] = [];
  const firstTable = sheets[0]?.table;
  const headerValueColumns = firstTable?.columns.filter((column) => column.kind === "value") ?? [];
  const headerLabelColumn = firstTable?.columns.find((column) => column.kind === "label");
  const headerUnitColumn = firstTable?.columns.find((column) => column.kind === "unit");

  if (firstTable) {
    rows.push([
      null,
      context.farm,
      "Дата",
      ...headerValueColumns.map((column) => formatDateHeader(column.id, column.title)),
    ]);
    rows.push([
      null,
      headerLabelColumn?.title ?? "Показатели",
      headerUnitColumn?.title ?? "Ед.изм",
      ...headerValueColumns.map((column) => formatDateYearHeader(column.id)),
    ]);
  }

  for (const sheet of sheets) {
    const startRow = rows.length;
    const valueColumns = sheet.table.columns.filter((column) => column.kind === "value");

    for (const row of sheet.table.rows) {
      rows.push([
        rows.length === startRow ? sheet.sheetName : null,
        createIndentedExcelLabel(row.label, row.level),
        row.unit,
        ...valueColumns.map((column) => getExcelMetricValue(row.values[column.id])),
      ]);
    }

    blocks.push({
      startRow,
      endRow: rows.length - 1,
      rowTones: sheet.table.rows.map((row) => row.tone),
    });
    rows.push([]);
  }

  if (rows.at(-1)?.length === 0) {
    rows.pop();
  }

  return { rows, blocks };
}
