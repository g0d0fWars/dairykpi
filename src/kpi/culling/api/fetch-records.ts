import { fetchJson } from "@/shared/api/fetch-json";
import { unwrapApiList, type ApiListResponse } from "@/shared/api/api-list-response";
import { buildDashboardApiUrl } from "@/shared/api/dashboard-api-url";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { CullingApiRecord } from "../model/types";

export async function fetchCullingRecords(filters: DashboardFilters) {
  const response = await fetchJson<ApiListResponse<CullingApiRecord>>(
    buildDashboardApiUrl("/api/v1/dairy_kpi/culling/", filters),
  );

  return unwrapApiList(response);
}
