import type { FarmName } from "@/shared/domain/dashboard-filters";

export type { ReproductionApiRecord } from "@/shared/domain/reproduction-record";

export type ReproductionMetricKey =
  | "preg_rate_cows"
  | "preg_rate_heifers"
  | "conception_total"
  | "conception_heifers"
  | "conception_cows"
  | "reproduction_total"
  | "reproduction_heifers"
  | "reproduction_cows"
  | "offspring_total"
  | "offspring_heifers_total"
  | "offspring_bulls_total"
  | "offspring_from_heifers_total"
  | "offspring_from_heifers_heifers"
  | "offspring_from_heifers_bulls"
  | "offspring_from_cows_total"
  | "offspring_from_cows_heifers"
  | "offspring_from_cows_bulls"
  | "stillbirth_total"
  | "stillbirth_heifers"
  | "stillbirth_bulls"
  | "abort";

export type ReproductionTableRow = {
  key: ReproductionMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
  values: Record<string, number | null>;
  periodTotal: number | null;
};

export type ReproductionDashboardModel = {
  farm: FarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: ReproductionTableRow[];
};
