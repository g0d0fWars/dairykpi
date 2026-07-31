import type { FarmName } from "./dashboard-filters";

export type CowApiRecord = {
  id: number;
  date: string;
  farm: FarmName | string;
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
