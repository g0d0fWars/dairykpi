import type { FarmName, OperationalFarmName } from "@/shared/domain/dashboard-filters";
import type { ReproductionApiRecord } from "@/shared/domain/reproduction-record";
import type {
  ReportTableEditableValueMetadata,
  ReportTableRollingValueDependency,
} from "@/shared/reporting/table-config";

export type CullingApiRecord = {
  id: number;
  date: string;
  farm: OperationalFarmName | string;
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
  culled_heifers_0_2: number | null;
  culled_heifers_2_6: number | null;
  culled_heifers_6_12: number | null;
  culled_heifers_12_18: number | null;
  culled_bulls: number | null;
  bulls_for_sale_balance?: number | null;
};

export type CowSaleSummaryApiRecord = {
  date: string;
  farm: OperationalFarmName | string;
  planned_cows: number;
  unplanned_cows: number;
};

export type CullingDashboardData = {
  records: CullingApiRecord[];
  reproductionRecords: ReproductionApiRecord[];
  cowSaleRecords: CowSaleSummaryApiRecord[];
};

export type CullingMetricKey =
  | "dead_total"
  | "dead_cows"
  | "dead_fresh_cows"
  | "dead_no_bred"
  | "dead_pregnant_heifer"
  | "dead_heifers"
  | "dead_bulls"
  | "culled_total"
  | "culled_cows"
  | "culled_fresh_cows"
  | "culled_no_bred"
  | "culled_pregnant_heifer"
  | "cow_sales_one_c_total"
  | "planned_cows"
  | "unplanned_cows"
  | "culled_heifers"
  | "culled_heifers_0_2"
  | "culled_heifers_2_6"
  | "culled_heifers_6_12"
  | "culled_heifers_12_18"
  | "culled_bulls"
  | "bulls_for_sale_balance";

export type CullingRowVariant = "default" | "section" | "emphasis" | "highlight";

export type CullingTableRow = {
  key: CullingMetricKey;
  label: string;
  unit: string;
  level: 0 | 1 | 2;
  variant: CullingRowVariant;
  editableValueMetadata?: Record<string, ReportTableEditableValueMetadata>;
  rollingValueDependencies?: Record<string, ReportTableRollingValueDependency>;
  values: Record<string, number | null>;
  periodTotal?: number | null;
};

export type CullingDashboardModel = {
  farm: FarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: CullingTableRow[];
};
