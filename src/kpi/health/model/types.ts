import type { FarmName } from "@/shared/domain/dashboard-filters";

export type HealthApiRecord = {
  id: number;
  date: string;
  farm: FarmName | string;
  cows_in_hospital: number | null;
  lame_cows: number | null;
  mast_cows: number | null;
  mast_therapy: number | null;
  mast_withdrawal: number | null;
  mast_new_cases: number | null;
  metrit: number | null;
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
  | "metrit"
  | "another"
  | "hospital_remove"
  | "good_cows_withdrawal";

export type HealthTableRow = {
  key: HealthMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
  values: Record<string, number | null>;
  periodTotal: number | null;
};

export type HealthDashboardModel = {
  farm: FarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: HealthTableRow[];
};
