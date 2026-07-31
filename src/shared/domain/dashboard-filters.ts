export type FarmName = "Аршиновка" | "Сердобск" | "Наровчат" | "Мегаферма";
export type OperationalFarmName = Exclude<FarmName, "Мегаферма">;
export type SelectableFarmName = FarmName;

export type DashboardFilters = {
  farm: SelectableFarmName;
  dateFrom: string;
  dateTo: string;
};

export type OperationalDashboardFilters = Omit<DashboardFilters, "farm"> & {
  farm: OperationalFarmName;
};

export const OPERATIONAL_FARM_NAMES: readonly OperationalFarmName[] = [
  "Аршиновка",
  "Сердобск",
  "Наровчат",
];

export function isOperationalFarmName(farm: FarmName): farm is OperationalFarmName {
  return farm !== "Мегаферма";
}

export function toOperationalDashboardFilters(
  filters: DashboardFilters,
  context: string,
): OperationalDashboardFilters {
  if (!isOperationalFarmName(filters.farm)) {
    throw new Error(`${context} is not available for ${filters.farm}`);
  }

  return {
    ...filters,
    farm: filters.farm,
  };
}
