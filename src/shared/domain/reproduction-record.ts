import type { OperationalFarmName } from "./dashboard-filters";

export type ReproductionApiRecord = {
  id: number;
  date: string;
  farm: OperationalFarmName | string;
  abort: number | null;
  bulls_from_cows: number | null;
  bulls_from_heifers: number | null;
  conception_cows: number | null;
  conception_heifers: number | null;
  cows_from_cows: number | null;
  cows_from_heifers: number | null;
  dead_bulls: number | null;
  dead_heifers: number | null;
  preg_rate_cows: number | null;
  preg_rate_heifers: number | null;
  reproduction_cows: number | null;
  reproduction_heifers: number | null;
};
