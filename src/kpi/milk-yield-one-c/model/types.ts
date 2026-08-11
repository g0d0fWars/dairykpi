import type { FarmName, OperationalFarmName } from "@/shared/domain/dashboard-filters";

export type MilkYieldOneCApiRecord = {
  date_only: string;
  farm_name: FarmName | string;
  sort_group: string;
  total_weight: number | null;
};

export type MilkYieldOneCMetricKey =
  | "total"
  | "per_milk_cow"
  | "per_forage_cow"
  | "premium"
  | "sort-1"
  | "sort-2"
  | "unsorted";

export type MilkYieldOneCRowVariant = "default" | "highlight";

export type MilkYieldOneCTableRow = {
  key: MilkYieldOneCMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
  variant: MilkYieldOneCRowVariant;
  values: Record<string, number | null>;
  periodTotal: number | null;
};

export type MilkYieldOneCDashboardModel = {
  farm: OperationalFarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: MilkYieldOneCTableRow[];
};
