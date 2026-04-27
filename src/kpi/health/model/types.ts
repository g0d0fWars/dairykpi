import type { FarmName } from "@/shared/domain/dashboard-filters";

export type HealthApiRecord = {
  id: number;
  date: string;
  farm: Exclude<FarmName, "Мегаферма"> | string;
  cows_in_hospital: number | null;
  lame_cows: number | null;
  mast_cows: number | null;
  mast_therapy: number | null;
  mast_withdrawal: number | null;
  mast_new_cases: number | null;
  another: number | null;
  hospital_remove: number | null;
  good_cows_withdrawal: number | null;
};

export type HealthMetricKey =
  | "cows_in_hospital"
  | "lame_cows"
  | "mast_cows"
  | "mast_therapy"
  | "mast_withdrawal"
  | "mast_new_cases"
  | "metritis"
  | "another"
  | "hospital_remove"
  | "good_cows_withdrawal";

export type HealthTableRow = {
  key: HealthMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
  values: Record<string, number | null>;
};

export type HealthDashboardModel = {
  farm: FarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: HealthTableRow[];
};

export type HealthTrendSeries = {
  id: HealthMetricKey;
  name: string;
  data: Array<number | null>;
};
