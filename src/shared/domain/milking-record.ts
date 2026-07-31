import type { OperationalFarmName } from "./dashboard-filters";

export type MilkingApiRecord = {
  id: number;
  date: string;
  farm: OperationalFarmName | string;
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
  farm: OperationalFarmName | string;
  feed_calves: number | null;
  lact_days: number | null;
};
