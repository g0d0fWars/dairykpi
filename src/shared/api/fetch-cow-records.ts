import { createApiRecordGuard } from "@/shared/api/api-list-response";
import { createDashboardQueryOptions } from "@/shared/api/dashboard-query-options";
import { fetchApiList } from "@/shared/api/fetch-api-list";
import type { CowApiRecord } from "@/shared/domain/cow-record";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";

const COW_NUMBER_FIELDS = [
  "total_cows",
  "heifers_0_2",
  "heifers_2_6",
  "heifers_6_12",
  "heifers_12_18",
  "pregnant_heifer",
  "only_cows",
  "milk_cows",
  "dry_cows",
] as const;

const isCowApiRecord = createApiRecordGuard<CowApiRecord>({
  numberFields: ["id"],
  stringFields: ["date", "farm"],
  nullableNumberFields: COW_NUMBER_FIELDS,
});

export async function fetchCowRecords(filters: DashboardFilters) {
  return fetchApiList({
    path: "/api/v1/dairy_kpi/cows/",
    filters,
    isItem: isCowApiRecord,
    context: "cows",
  });
}

export function createCowRecordsQueryOptions(filters: DashboardFilters) {
  return createDashboardQueryOptions({
    queryKey: ["cows", filters.farm, filters.dateFrom, filters.dateTo] as const,
    queryFn: () => fetchCowRecords(filters),
  });
}
