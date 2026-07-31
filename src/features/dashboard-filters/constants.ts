import { addDays, format } from "date-fns";
import type { DashboardFilters, SelectableFarmName } from "./types";

export const FARM_OPTIONS: SelectableFarmName[] = [
  "Аршиновка",
  "Сердобск",
  "Наровчат",
  "Мегаферма",
];

export function getLatestAvailableDateValue() {
  return format(addDays(new Date(), -1), "yyyy-MM-dd");
}

export function createDefaultFilters(): DashboardFilters {
  const latestAvailableDate = addDays(new Date(), -1);

  return {
    farm: "Аршиновка",
    dateFrom: format(addDays(latestAvailableDate, -6), "yyyy-MM-dd"),
    dateTo: format(latestAvailableDate, "yyyy-MM-dd"),
  };
}
