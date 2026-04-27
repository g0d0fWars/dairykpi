import { fetchJson } from "@/shared/api/fetch-json";
import { unwrapApiList, type ApiListResponse } from "@/shared/api/api-list-response";
import { buildDashboardApiUrl } from "@/shared/api/dashboard-api-url";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { CowApiRecord } from "../model/types";

export async function fetchCowRecords(filters: DashboardFilters) {
  const response = await fetchJson<ApiListResponse<CowApiRecord>>(
    buildDashboardApiUrl("/api/v1/dairy_kpi/cows/", filters),
  );

  return unwrapApiList(response);
}
