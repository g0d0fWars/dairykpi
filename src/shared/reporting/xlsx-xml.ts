import type {
  ReportWorkbookLayout,
  ReportWorkbookTableBlock,
  WorksheetCellValue,
  WorksheetMerge,
  WorksheetRow,
} from "./excel-types";

type XlsxCellStyle =
  | "data"
  | "dataBold"
  | "dataBoldRight"
  | "dataRight"
  | "header"
  | "module"
  | "unit";

const XLSX_CONTENT_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml";
const WORKSHEET_CONTENT_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml";
const STYLES_CONTENT_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml";
const RELATIONSHIPS_CONTENT_TYPE = "application/vnd.openxmlformats-package.relationships+xml";
const XML_CONTENT_TYPE = "application/xml";
const STYLE_IDS: Record<XlsxCellStyle, number> = {
  data: 1,
  dataBold: 2,
  dataRight: 3,
  dataBoldRight: 4,
  header: 5,
  unit: 6,
  module: 7,
};

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getExcelColumnName(index: number) {
  let columnIndex = index;
  let columnName = "";

  while (columnIndex > 0) {
    const remainder = (columnIndex - 1) % 26;
    columnName = String.fromCharCode(65 + remainder) + columnName;
    columnIndex = Math.floor((columnIndex - 1) / 26);
  }

  return columnName;
}

function getCellReference(rowIndex: number, columnIndex: number) {
  return `${getExcelColumnName(columnIndex)}${rowIndex}`;
}

function getRowHeight(row: WorksheetRow) {
  const label = row[1] == null ? "" : String(row[1]);
  const explicitLineCount = Math.max(label.split(/\r\n|\r|\n/).length, 1);
  const estimatedWrappedLineCount = Math.max(Math.ceil(label.length / 42), 1);

  return Math.max(18, Math.max(explicitLineCount, estimatedWrappedLineCount) * 18);
}

function getWorksheetStyle({
  columnIndex,
  rowIndex,
  layout,
}: {
  columnIndex: number;
  rowIndex: number;
  layout: ReportWorkbookLayout;
}): XlsxCellStyle {
  if (rowIndex <= 2) {
    return "header";
  }

  const block = layout.blocks.find(
    (candidate) => rowIndex - 1 >= candidate.startRow && rowIndex - 1 <= candidate.endRow,
  );

  if (!block) {
    return "data";
  }

  if (columnIndex === 1) {
    return "module";
  }

  if (columnIndex === 3) {
    return "unit";
  }

  const rowTone = block.rowTones[rowIndex - block.startRow - 1];
  const isSectionRow = rowTone === "section" || rowTone === "emphasis" || rowTone === "highlight";
  const isMetricColumn = columnIndex >= 4;

  if (isSectionRow && isMetricColumn) {
    return "dataBoldRight";
  }

  if (isSectionRow) {
    return "dataBold";
  }

  return isMetricColumn ? "dataRight" : "data";
}

function serializeCell({
  value,
  rowIndex,
  columnIndex,
  style,
}: {
  value: WorksheetCellValue;
  rowIndex: number;
  columnIndex: number;
  style: XlsxCellStyle;
}) {
  const reference = getCellReference(rowIndex, columnIndex);
  const styleId = STYLE_IDS[style];

  if (value == null || value === "") {
    return `<c r="${reference}" s="${styleId}"/>`;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return `<c r="${reference}" s="${styleId}"><v>${value}</v></c>`;
  }

  return `<c r="${reference}" s="${styleId}" t="inlineStr"><is><t>${escapeXml(
    String(value),
  )}</t></is></c>`;
}

function serializeWorksheetRows({
  layout,
  columnCount,
}: {
  layout: ReportWorkbookLayout;
  columnCount: number;
}) {
  return layout.rows
    .map((row, rowOffset) => {
      const rowIndex = rowOffset + 1;
      const rowHeight = rowIndex <= 2 ? 24 : getRowHeight(row);
      const cells = Array.from({ length: columnCount }, (_, columnOffset) => {
        const columnIndex = columnOffset + 1;

        return serializeCell({
          value: row[columnOffset] ?? null,
          rowIndex,
          columnIndex,
          style: getWorksheetStyle({ columnIndex, rowIndex, layout }),
        });
      }).join("");

      return `<row r="${rowIndex}" ht="${rowHeight}" customHeight="1">${cells}</row>`;
    })
    .join("");
}

function buildReportWorkbookWorksheetMerges(
  blocks: readonly ReportWorkbookTableBlock[],
): WorksheetMerge[] {
  return blocks
    .filter((block) => block.endRow > block.startRow)
    .map((block) => ({
      s: { r: block.startRow, c: 0 },
      e: { r: block.endRow, c: 0 },
    }));
}

function serializeWorksheetMerges(layout: ReportWorkbookLayout) {
  const merges = buildReportWorkbookWorksheetMerges(layout.blocks);

  if (merges.length === 0) {
    return "";
  }

  const mergeCells = merges
    .map((merge) => {
      const start = getCellReference(merge.s.r + 1, merge.s.c + 1);
      const end = getCellReference(merge.e.r + 1, merge.e.c + 1);

      return `<mergeCell ref="${start}:${end}"/>`;
    })
    .join("");

  return `<mergeCells count="${merges.length}">${mergeCells}</mergeCells>`;
}

export function buildWorksheetXml({
  layout,
  columnCount,
}: {
  layout: ReportWorkbookLayout;
  columnCount: number;
}) {
  const lastCellReference = getCellReference(
    Math.max(layout.rows.length, 1),
    Math.max(columnCount, 1),
  );
  const columns = [
    '<col min="1" max="1" width="5" customWidth="1"/>',
    '<col min="2" max="2" width="42" customWidth="1"/>',
    '<col min="3" max="3" width="10" customWidth="1"/>',
    columnCount > 3 ? `<col min="4" max="${columnCount}" width="12" customWidth="1"/>` : "",
  ].join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<dimension ref="A1:${lastCellReference}"/>
<sheetViews><sheetView workbookViewId="0"><pane xSplit="3" ySplit="2" topLeftCell="D3" activePane="bottomRight" state="frozen"/><selection pane="bottomRight" activeCell="D3" sqref="D3"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="18"/>
<cols>${columns}</cols>
<sheetData>${serializeWorksheetRows({ layout, columnCount })}</sheetData>
${serializeWorksheetMerges(layout)}
<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>
<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;
}

export function buildStylesXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="3">
<font><sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="14"/><color theme="1"/><name val="Calibri"/><family val="2"/></font>
</fonts>
<fills count="3">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFCCFFCC"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left style="thin"><color rgb="FF000000"/></left><right style="thin"><color rgb="FF000000"/></right><top style="thin"><color rgb="FF000000"/></top><bottom style="thin"><color rgb="FF000000"/></bottom><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="8">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="2" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" textRotation="90" wrapText="1"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
<dxfs count="0"/><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>
</styleSheet>`;
}

export function buildWorkbookXml(sheetName: string) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<bookViews><workbookView xWindow="0" yWindow="0" windowWidth="16384" windowHeight="8192"/></bookViews>
<sheets><sheet name="${escapeXml(sheetName)}" sheetId="1" r:id="rId1"/></sheets>
<calcPr calcId="191029"/>
</workbook>`;
}

export function buildWorkbookRelationshipsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
}

export function buildRootRelationshipsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
}

export function buildContentTypesXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="${RELATIONSHIPS_CONTENT_TYPE}"/>
<Default Extension="xml" ContentType="${XML_CONTENT_TYPE}"/>
<Override PartName="/xl/workbook.xml" ContentType="${XLSX_CONTENT_TYPE}"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="${WORKSHEET_CONTENT_TYPE}"/>
<Override PartName="/xl/styles.xml" ContentType="${STYLES_CONTENT_TYPE}"/>
</Types>`;
}
