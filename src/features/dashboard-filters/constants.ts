import { addDays, format } from "date-fns";
import type { DashboardFilters, FarmName } from "./types";

export const FARM_OPTIONS: FarmName[] = [
  "Аршиновка",
  "Сердобск",
  "Наровчат",
  "Мегаферма",
];

export function getTodayDateValue() {
  return format(new Date(), "yyyy-MM-dd");
}

export function createDefaultFilters(): DashboardFilters {
  const today = new Date();

  return {
    farm: "Аршиновка",
    dateFrom: format(addDays(today, -6), "yyyy-MM-dd"),
    dateTo: getTodayDateValue(),
  };
}
