import type { FarmName } from "@/shared/domain/dashboard-filters";

export type CowApiRecord = {
  id: number;
  date: string;
  farm: Exclude<FarmName, "Мегаферма"> | string;
  total_cows: number | null;
  heifers_0_2: number | null;
  heifers_2_6: number | null;
  heifers_6_12: number | null;
  heifers_12_18: number | null;
  pregnant_heifer: number | null;
  only_cows: number | null;
  milk_cows: number | null;
  dry_cows: number | null;
};

export type HerdMetricKey =
  | "total_cows"
  | "heifers_0_2"
  | "heifers_2_6"
  | "heifers_6_12"
  | "heifers_12_18"
  | "pregnant_heifer"
  | "only_cows"
  | "milk_cows"
  | "dry_cows";

export type HerdCompositionMetricKey = HerdMetricKey;

export type HerdTableRow = {
  key: HerdMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
  values: Record<string, number | null>;
};

export type HerdDashboardModel = {
  farm: FarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: HerdTableRow[];
};

export type HerdTrendSeries = {
  id: HerdCompositionMetricKey;
  name: string;
  data: Array<number | null>;
};

export type HerdTrendCompositionSeries = {
  id: HerdCompositionMetricKey;
  name: string;
  percentages: Array<number | null>;
  indexPercentages: Array<number | null>;
  values: Array<number | null>;
};

export type HerdTotalTrendSeries = {
  name: string;
  data: Array<number | null>;
};

export type HerdTrendChartData = {
  composition: HerdTrendCompositionSeries[];
  totalHerd: HerdTotalTrendSeries;
  totalHerdDelta: Array<number | null>;
};
