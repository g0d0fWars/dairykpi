import {
  buildExcelFileName,
  buildReportWorkbookLayout,
  sanitizeExcelWorksheetName,
} from "./excel-workbook-layout";
import type { ExcelExportContext, ExcelExportSheet } from "./excel-types";
import { createStoredZip, type XlsxFile } from "./xlsx-zip";
import {
  buildContentTypesXml,
  buildRootRelationshipsXml,
  buildStylesXml,
  buildWorkbookRelationshipsXml,
  buildWorkbookXml,
  buildWorksheetXml,
} from "./xlsx-xml";

export type {
  ExcelExportContext,
  ExcelExportSheet,
  WorksheetCellValue,
  WorksheetMerge,
  WorksheetRow,
} from "./excel-types";

const REPORT_WORKBOOK_SHEET_NAME = "Дашборд";
const EXCEL_MIME_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export function buildReportWorkbook({
  sheets,
  context,
}: {
  sheets: ExcelExportSheet[];
  context: ExcelExportContext;
}) {
  const layout = buildReportWorkbookLayout({ sheets, context });
  const columnCount = layout.rows.reduce((max, row) => Math.max(max, row.length), 0);
  const sheetName = sanitizeExcelWorksheetName(REPORT_WORKBOOK_SHEET_NAME);
  const files: XlsxFile[] = [
    { path: "[Content_Types].xml", content: buildContentTypesXml() },
    { path: "_rels/.rels", content: buildRootRelationshipsXml() },
    { path: "xl/workbook.xml", content: buildWorkbookXml(sheetName) },
    { path: "xl/_rels/workbook.xml.rels", content: buildWorkbookRelationshipsXml() },
    { path: "xl/styles.xml", content: buildStylesXml() },
    { path: "xl/worksheets/sheet1.xml", content: buildWorksheetXml({ layout, columnCount }) },
  ];

  return createStoredZip(files);
}

function downloadWorkbookBuffer(buffer: ArrayBuffer, fileName: string) {
  const blob = new Blob([buffer as BlobPart], { type: EXCEL_MIME_TYPE });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export async function downloadReportTablesWorkbook({
  sheets,
  context,
}: {
  sheets: ExcelExportSheet[];
  context: ExcelExportContext;
}) {
  const buffer = buildReportWorkbook({ sheets, context });

  downloadWorkbookBuffer(buffer, buildExcelFileName(context));
}
