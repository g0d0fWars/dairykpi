import type { ColumnWidthPolicy } from "@/shared/reporting/table-config";

type ColumnSizing = {
  minWidth: number;
  maxWidth?: number;
  width?: number;
};

const COLUMN_SIZING: Record<ColumnWidthPolicy, ColumnSizing> = {
  label: {
    minWidth: 280,
    maxWidth: 420,
  },
  unit: {
    width: 96,
    minWidth: 96,
  },
  metric: {
    minWidth: 110,
    maxWidth: 160,
  },
};

export function getColumnSizing(policy: ColumnWidthPolicy) {
  return COLUMN_SIZING[policy];
}
