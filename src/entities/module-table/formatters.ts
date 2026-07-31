import { cn } from "@/shared/lib/class-names";
import type { ReportTableRow, ReportTableValue, RowTone } from "@/shared/reporting/table-config";

export function formatMetricValue(value: ReportTableValue | undefined) {
  return value ?? "—";
}

export function getIndent(level: ReportTableRow["level"], indentSize = 18) {
  return `${level * indentSize}px`;
}

export function getRowToneClassName(tone: RowTone) {
  return cn(
    tone === "section" && "report-table-row-section",
    tone === "emphasis" && "report-table-row-emphasis",
    tone === "highlight" && "report-table-row-highlight",
  );
}

export function getLabelToneClassName(tone: RowTone) {
  return tone === "default" ? "" : "font-medium font-semibold";
}
