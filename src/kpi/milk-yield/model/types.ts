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

export type MilkingApiRecord = {
  id: number;
  date: string;
  farm: Exclude<FarmName, "Мегаферма"> | string;
  dmb: 1 | 2 | 3 | number;
  cows: number | null;
  first_milking: number | null;
  second_milking: number | null;
  third_milking: number | null;
  milk_per_cow: number | null;
};

export type AdditionalMilkingApiRecord = {
  id: number;
  date: string;
  farm: Exclude<FarmName, "Мегаферма"> | string;
  feed_calves: number | null;
  lact_days: number | null;
};

export type MilkYieldDmbNumber = 1 | 2 | 3;
export type MilkYieldMilkingSlot = "first" | "second" | "third";

export type MilkYieldMetricKey =
  | "gross_daily_total"
  | "daily_delta"
  | `dmb_${MilkYieldDmbNumber}_total`
  | `dmb_${MilkYieldDmbNumber}_${MilkYieldMilkingSlot}_vs`
  | `dmb_${MilkYieldDmbNumber}_${MilkYieldMilkingSlot}_unsorted`
  | `dmb_${MilkYieldDmbNumber}_cows`
  | "unsorted_total"
  | "vs_total"
  | "colostrum_total"
  | "average_lact_days"
  | "per_milk_cow"
  | "per_forage_cow"
  | "feed_calves"
  | "milk_for_calves";

export type MilkYieldRowVariant =
  | "default"
  | "section"
  | "emphasis"
  | "highlight";

export type MilkYieldTableRow = {
  key: MilkYieldMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
  variant: MilkYieldRowVariant;
  values: Record<string, number | null>;
};

export type MilkYieldDashboardModel = {
  farm: FarmName;
  dateColumns: string[];
  hasData: boolean;
  emptyTitle: string | null;
  rows: MilkYieldTableRow[];
};
