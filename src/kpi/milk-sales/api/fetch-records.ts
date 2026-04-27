import { buildDashboardApiUrl } from "@/shared/api/dashboard-api-url";
import { fetchJson } from "@/shared/api/fetch-json";
import { unwrapApiList } from "@/shared/api/api-list-response";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type {
  MilkSalesApiRecord,
  MilkSalesApiResponse,
} from "../model/types";

export async function fetchMilkSalesRecords(
  filters: DashboardFilters,
): Promise<MilkSalesApiRecord[]> {
  const response = await fetchJson<MilkSalesApiResponse>(
    buildDashboardApiUrl("/api/v1/dairy_kpi/sales", filters),
  );

  return unwrapApiList(response);
}
