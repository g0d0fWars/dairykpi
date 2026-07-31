import type { FarmName } from "../../../shared/domain/dashboard-filters";

export const OPERATIONAL_FARM_MODULE_IDS = [
  "herd",
  "milk-yield-one-c",
  "milk-yield",
  "milk-sales",
  "reproduction",
  "losses-sales",
  "health",
  "transfer",
] as const;

export const MEGAFARM_MODULE_IDS = [
  "herd",
  "reproduction",
  "losses-sales",
  "health",
  "transfer",
] as const;

export function getDashboardModuleIdsForFarm(farm: FarmName): readonly string[] {
  return farm === "Мегаферма" ? MEGAFARM_MODULE_IDS : OPERATIONAL_FARM_MODULE_IDS;
}
