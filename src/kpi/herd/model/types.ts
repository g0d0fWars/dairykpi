import type { FarmName } from "@/shared/domain/dashboard-filters";

export type { CowApiRecord } from "@/shared/domain/cow-record";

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
  periodAverage: number | null;
};

export type HerdDashboardModel = {
  farm: FarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: HerdTableRow[];
};

export type HerdTrendCompositionSeries = {
  id: HerdCompositionMetricKey;
  name: string;
  percentages: Array<number | null>;
  indexPercentages: Array<number | null>;
  values: Array<number | null>;
};

export type HerdTrendChartData = {
  composition: HerdTrendCompositionSeries[];
};
