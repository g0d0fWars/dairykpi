import type { SelectableFarmName } from "@/shared/domain/dashboard-filters";

export type TransferMetricKey =
  | "arsh_to_megaf"
  | "nar_to_megaf"
  | "serd_to_megaf"
  | "arsh_to_serd"
  | "nar_to_serd"
  | "megaf_to_serd"
  | "nar_to_arsh"
  | "serd_to_arsh"
  | "megaf_to_arsh"
  | "arsh_to_nar"
  | "serd_to_nar"
  | "megaf_to_nar";

export type TransferApiRecord = {
  date: string;
  id: number;
} & Record<TransferMetricKey, number>;

export type TransferTableRow = {
  key: TransferMetricKey;
  label: string;
  unit: string;
  level: 0;
  values: Record<string, number | null>;
  periodTotal: number | null;
};

export type TransferDashboardModel = {
  farm: SelectableFarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: TransferTableRow[];
};
