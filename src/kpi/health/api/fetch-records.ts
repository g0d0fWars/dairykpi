import { fetchJson } from "@/shared/api/fetch-json";
import { unwrapApiList, type ApiListResponse } from "@/shared/api/api-list-response";
import { buildDashboardApiUrl } from "@/shared/api/dashboard-api-url";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { HealthApiRecord } from "../model/types";

export async function fetchHealthRecords(filters: DashboardFilters) {
  const response = await fetchJson<ApiListResponse<HealthApiRecord>>(
    buildDashboardApiUrl("/api/v1/dairy_kpi/health/", filters),
  );

  return unwrapApiList(response);
}
