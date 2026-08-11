import type { ColumnWidthPolicy } from "@/shared/reporting/table-config";

type ColumnSizing = {
  minWidth: number;
  maxWidth?: number;
  width?: number;
};

const COLUMN_SIZING: Record<ColumnWidthPolicy, ColumnSizing> = {
  label: {
    width: 280,
    minWidth: 280,
    maxWidth: 280,
  },
  unit: {
    width: 96,
    minWidth: 96,
    maxWidth: 96,
  },
  metric: {
    width: 92,
    minWidth: 92,
    maxWidth: 92,
  },
  summary: {
    width: 152,
    minWidth: 152,
    maxWidth: 152,
  },
};

export function getColumnSizing(policy: ColumnWidthPolicy) {
  return COLUMN_SIZING[policy];
}
