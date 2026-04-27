import type { DashboardFilters } from "@/shared/domain/dashboard-filters";

export function buildDashboardApiUrl(path: string, filters: DashboardFilters) {
  const params = new URLSearchParams({
    date_from: filters.dateFrom,
    date_to: filters.dateTo,
    farm: filters.farm,
  });

  return `${path}?${params.toString()}`;
}
