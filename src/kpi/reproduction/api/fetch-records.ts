import { fetchJson } from "@/shared/api/fetch-json";
import { unwrapApiList, type ApiListResponse } from "@/shared/api/api-list-response";
import { buildDashboardApiUrl } from "@/shared/api/dashboard-api-url";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { ReproductionApiRecord } from "../model/types";

export async function fetchReproductionRecords(filters: DashboardFilters) {
  const response = await fetchJson<ApiListResponse<ReproductionApiRecord>>(
    buildDashboardApiUrl("/api/v1/dairy_kpi/reproduction/", filters),
  );

  return unwrapApiList(response);
}
