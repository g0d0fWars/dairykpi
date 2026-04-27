import type { FarmName } from "@/shared/domain/dashboard-filters";

export type MilkSalesApiRecord = {
  avg_bact_obs: number | null;
  avg_fat: number | null;
  avg_prot: number | null;
  avg_somatic: number | null;
  date_only: string;
  farm_name: FarmName | string;
  sort_group: string;
  total_weight: number | null;
};

export type MilkSalesApiResponse = {
  value: MilkSalesApiRecord[];
  Count: number;
};

export type MilkSalesRowVariant = "default" | "section";

export type MilkSalesTableRow = {
  key: string;
  label: string;
  unit: string;
  level: 0 | 1;
  variant: MilkSalesRowVariant;
  values: Record<string, number | null>;
};

export type MilkSalesDashboardModel = {
  farm: FarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: MilkSalesTableRow[];
};
