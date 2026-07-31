import { createApiRecordGuard } from "@/shared/api/api-list-response";
import { createDashboardQueryOptions } from "@/shared/api/dashboard-query-options";
import { fetchApiList } from "@/shared/api/fetch-api-list";
import type {
  DashboardFilters,
  OperationalDashboardFilters,
} from "@/shared/domain/dashboard-filters";
import type { ReproductionApiRecord } from "@/shared/domain/reproduction-record";

const REPRODUCTION_NUMBER_FIELDS = [
  "abort",
  "bulls_from_cows",
  "bulls_from_heifers",
  "conception_cows",
  "conception_heifers",
  "cows_from_cows",
  "cows_from_heifers",
  "dead_bulls",
  "dead_heifers",
  "preg_rate_cows",
  "preg_rate_heifers",
  "reproduction_cows",
  "reproduction_heifers",
] as const;

const isReproductionApiRecord = createApiRecordGuard<ReproductionApiRecord>({
  numberFields: ["id"],
  stringFields: ["date", "farm"],
  nullableNumberFields: REPRODUCTION_NUMBER_FIELDS,
});

export async function fetchReproductionRecords(filters: DashboardFilters) {
  return fetchApiList({
    path: "/api/v1/dairy_kpi/reproduction/",
    filters,
    isItem: isReproductionApiRecord,
    context: "reproduction",
  });
}

export function createReproductionRecordsQueryOptions(filters: OperationalDashboardFilters) {
  return createDashboardQueryOptions({
    queryKey: ["reproduction", filters.farm, filters.dateFrom, filters.dateTo] as const,
    queryFn: () => fetchReproductionRecords(filters),
  });
}
