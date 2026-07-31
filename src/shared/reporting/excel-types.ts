import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { ReportTableConfig, ReportTableValue } from "./table-config";

export type ExcelExportContext = Pick<DashboardFilters, "farm" | "dateFrom" | "dateTo">;

export type ExcelExportSheet = {
  sheetName: string;
  table: ReportTableConfig;
};

export type WorksheetCellValue = ReportTableValue;
export type WorksheetRow = WorksheetCellValue[];
export type WorksheetMerge = {
  s: { r: number; c: number };
  e: { r: number; c: number };
};

export type ReportWorkbookTableBlock = {
  startRow: number;
  endRow: number;
  rowTones: ReportTableConfig["rows"][number]["tone"][];
};

export type ReportWorkbookLayout = {
  rows: WorksheetRow[];
  blocks: ReportWorkbookTableBlock[];
};
