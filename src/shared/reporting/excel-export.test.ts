import { describe, expect, it } from "vitest";
import {
  buildExcelFileName,
  buildReportTableWorksheetRows,
  sanitizeExcelWorksheetName,
} from "./excel-export";
import type { ReportTableConfig } from "./table-config";

const table: ReportTableConfig = {
  persistenceId: "herd",
  loadingCopy: "Loading",
  emptyTitle: null,
  indentSize: 2,
  columns: [
    { id: "metric", title: "Metric", kind: "label", widthPolicy: "label" },
    { id: "unit", title: "Unit", kind: "unit", widthPolicy: "unit" },
    { id: "2026-04-13", title: "13.04", kind: "value", widthPolicy: "metric" },
    { id: "2026-04-14", title: "14.04", kind: "value", widthPolicy: "metric" },
  ],
  rows: [
    {
      id: "total",
      label: "Total cows",
      unit: "heads",
      level: 0,
      tone: "section",
      values: { "2026-04-13": 10, "2026-04-14": null },
    },
    {
      id: "milk",
      label: "Milk cows",
      unit: "heads",
      level: 1,
      tone: "default",
      values: { "2026-04-13": 7, "2026-04-14": 8 },
    },
  ],
};

describe("excel export", () => {
  it("builds worksheet rows from report table config and context", () => {
    expect(
      buildReportTableWorksheetRows({
        table,
        context: {
          farm: "Аршиновка",
          dateFrom: "2026-04-13",
          dateTo: "2026-04-14",
        },
      }),
    ).toEqual([
      ["Farm", "Аршиновка", "Period", "2026-04-13 - 2026-04-14"],
      [],
      ["Metric", "Unit", "13.04", "14.04"],
      ["Total cows", "heads", 10, null],
      ["  Milk cows", "heads", 7, 8],
    ]);
  });

  it("sanitizes Excel worksheet names", () => {
    expect(sanitizeExcelWorksheetName("A/B*C?[bad] name that is too long")).toBe(
      "A_B_C__bad_ name that is too lo",
    );
    expect(sanitizeExcelWorksheetName("[]:*?/")).toBe("Sheet");
  });

  it("builds a filter-aware xlsx file name", () => {
    expect(
      buildExcelFileName({
        farm: "Аршиновка",
        dateFrom: "2026-04-13",
        dateTo: "2026-04-14",
      }),
    ).toBe("dairy-dashboard_Аршиновка_2026-04-13_2026-04-14.xlsx");
  });
});
