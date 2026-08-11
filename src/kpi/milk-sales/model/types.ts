import type { MilkForCalvesOneCApiRecord } from "@/kpi/milk-yield/model/types";
import type { FarmName, OperationalFarmName } from "@/shared/domain/dashboard-filters";
import type { ReproductionApiRecord } from "@/shared/domain/reproduction-record";
import type {
  ReportTableEditableValueMetadata,
  ReportTableRollingValueDependency,
} from "@/shared/reporting/table-config";
import type { MilkYieldOneCApiRecord } from "@/kpi/milk-yield-one-c/model/types";
import type { MilkBalanceApiRecord } from "../api/fetch-milk-balance-records";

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

export type MilkSalesRowVariant = "default" | "section";

export type MilkSalesDashboardData = {
  sourceDateFrom: string;
  salesRecords: MilkSalesApiRecord[];
  milkYieldOneCRecords: MilkYieldOneCApiRecord[];
  milkForCalvesRecords: MilkForCalvesOneCApiRecord[];
  reproductionRecords: ReproductionApiRecord[];
  milkBalanceRecords: MilkBalanceApiRecord[];
};

export type MilkSalesTableRow = {
  key: string;
  label: string;
  unit: string;
  level: 0 | 1;
  variant: MilkSalesRowVariant;
  editableValueMetadata?: Record<string, ReportTableEditableValueMetadata>;
  rollingValueDependencies?: Record<string, ReportTableRollingValueDependency>;
  values: Record<string, number | null>;
  periodTotal?: number | null;
};

export type MilkSalesDashboardModel = {
  farm: OperationalFarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: MilkSalesTableRow[];
};
