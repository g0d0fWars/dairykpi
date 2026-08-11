import type { OperationalFarmName } from "@/shared/domain/dashboard-filters";

export type { CowApiRecord } from "@/shared/domain/cow-record";
export type {
  AdditionalMilkingApiRecord,
  MilkingApiRecord,
} from "@/shared/domain/milking-record";
export type { ReproductionApiRecord } from "@/shared/domain/reproduction-record";

export type MilkForCalvesOneCApiRecord = {
  date_only: string;
  farm_name: OperationalFarmName | string;
  total_weight: number | null;
};

export type MilkYieldDmbNumber = 1 | 2 | 3;
export type MilkYieldMilkingSlot = "first" | "second" | "third";

export type MilkYieldMetricKey =
  | "gross_daily_total"
  | "daily_delta"
  | `dmb_${MilkYieldDmbNumber}_total`
  | `dmb_${MilkYieldDmbNumber}_${MilkYieldMilkingSlot}`
  | `dmb_${MilkYieldDmbNumber}_cows`
  | "colostrum_total"
  | "average_lact_days"
  | "per_milk_cow"
  | "per_forage_cow"
  | "feed_calves"
  | "milk_for_calves";

export type MilkYieldRowVariant = "default" | "section" | "emphasis" | "highlight";

export type MilkYieldTableRow = {
  key: MilkYieldMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
  variant: MilkYieldRowVariant;
  values: Record<string, number | null>;
  periodAverage: number | null;
};

export type MilkYieldDashboardModel = {
  farm: OperationalFarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: MilkYieldTableRow[];
};
