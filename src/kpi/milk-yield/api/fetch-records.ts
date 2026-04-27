import { fetchJson } from "@/shared/api/fetch-json";
import { unwrapApiList, type ApiListResponse } from "@/shared/api/api-list-response";
import { buildDashboardApiUrl } from "@/shared/api/dashboard-api-url";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type {
  AdditionalMilkingApiRecord,
  CowApiRecord,
  MilkingApiRecord,
} from "../model/types";

async function fetchMilkingRecords(filters: DashboardFilters) {
  const response = await fetchJson<ApiListResponse<MilkingApiRecord>>(
    buildDashboardApiUrl("/api/v1/dairy_kpi/milking/", filters),
  );

  return unwrapApiList(response);
}

async function fetchAdditionalMilkingRecords(filters: DashboardFilters) {
  const response = await fetchJson<ApiListResponse<AdditionalMilkingApiRecord>>(
    buildDashboardApiUrl("/api/v1/dairy_kpi/additional_milking/", filters),
  );

  return unwrapApiList(response);
}

async function fetchCowRecords(filters: DashboardFilters) {
  const response = await fetchJson<ApiListResponse<CowApiRecord>>(
    buildDashboardApiUrl("/api/v1/dairy_kpi/cows/", filters),
  );

  return unwrapApiList(response);
}

export async function fetchMilkYieldRecords(filters: DashboardFilters): Promise<{
  milkingRecords: MilkingApiRecord[];
  additionalMilkingRecords: AdditionalMilkingApiRecord[];
  cowRecords: CowApiRecord[];
}> {
  const [milkingRecords, additionalMilkingRecords, cowRecords] = await Promise.all([
    fetchMilkingRecords(filters),
    fetchAdditionalMilkingRecords(filters),
    fetchCowRecords(filters),
  ]);

  return {
    milkingRecords,
    additionalMilkingRecords,
    cowRecords,
  };
}
