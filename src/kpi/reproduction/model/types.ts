import type { FarmName } from "@/shared/domain/dashboard-filters";

export type ReproductionApiRecord = {
  id: number;
  date: string;
  farm: Exclude<FarmName, "Мегаферма"> | string;
  abort: number | null;
  bulls_from_cows: number | null;
  bulls_from_heifers: number | null;
  conception_cows: number | null;
  conception_heifers: number | null;
  cows_from_cows: number | null;
  cows_from_heifers: number | null;
  dead_cows: number | null;
  dead_heifers: number | null;
  preg_rate_cows: number | null;
  preg_rate_heifers: number | null;
  reproduction_cows: number | null;
  reproduction_heifers: number | null;
};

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
  | "stillbirth_cows"
  | "abort";

export type ReproductionTableRow = {
  key: ReproductionMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
  values: Record<string, number | null>;
};

export type ReproductionDashboardModel = {
  farm: FarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: ReproductionTableRow[];
};

export type ReproductionTrendSeries = {
  id: ReproductionMetricKey;
  name: string;
  data: Array<number | null>;
};
