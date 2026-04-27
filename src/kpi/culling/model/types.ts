import type { FarmName } from "@/shared/domain/dashboard-filters";

export type CullingApiRecord = {
  id: number;
  date: string;
  farm: Exclude<FarmName, "Мегаферма"> | string;
  dead_cows: number | null;
  dead_fresh_cows: number | null;
  dead_no_bred: number | null;
  dead_pregnant_heifer: number | null;
  dead_heifers: number | null;
  dead_bulls: number | null;
  culled_cows: number | null;
  culled_fresh_cows: number | null;
  culled_no_bred: number | null;
  culled_pregnant_heifer: number | null;
  culled_heifers: number | null;
  culled_bulls: number | null;
};

export type CullingMetricKey =
  | "dead_total"
  | "dead_cows"
  | "dead_fresh_cows"
  | "dead_no_bred"
  | "dead_productive_cows"
  | "dead_pregnant_heifer"
  | "dead_heifers"
  | "dead_bulls"
  | "culled_total"
  | "culled_cows"
  | "culled_fresh_cows"
  | "culled_productive_cows"
  | "culled_no_bred"
  | "planned_culled_cows_to_meat"
  | "planned_culled_no_bred"
  | "planned_culled_productive_cows"
  | "culled_pregnant_heifer"
  | "planned_culled_pregnant_heifer_to_meat"
  | "culled_heifers"
  | "culled_heifers_0_2"
  | "culled_heifers_2_6"
  | "culled_heifers_6_12"
  | "culled_heifers_12_18"
  | "culled_bulls";

export type CullingRowVariant = "default" | "section" | "emphasis" | "highlight";

export type CullingTableRow = {
  key: CullingMetricKey;
  label: string;
  unit: string;
  level: 0 | 1 | 2;
  variant: CullingRowVariant;
  values: Record<string, number | null>;
};

export type CullingDashboardModel = {
  farm: FarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: CullingTableRow[];
};

export type CullingTrendSeries = {
  id: CullingMetricKey;
  name: string;
  data: Array<number | null>;
};
