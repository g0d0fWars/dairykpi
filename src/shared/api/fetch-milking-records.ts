import { createApiRecordGuard } from "@/shared/api/api-list-response";
import { fetchApiList } from "@/shared/api/fetch-api-list";
import type { OperationalDashboardFilters } from "@/shared/domain/dashboard-filters";
import type { MilkingApiRecord } from "@/shared/domain/milking-record";

const MILKING_NUMBER_FIELDS = [
  "cows",
  "first_milking",
  "second_milking",
  "third_milking",
  "milk_per_cow",
] as const;

const isMilkingApiRecord = createApiRecordGuard<MilkingApiRecord>({
  numberFields: ["id", "dmb"],
  stringFields: ["date", "farm"],
  nullableNumberFields: MILKING_NUMBER_FIELDS,
});

export async function fetchMilkingRecords(filters: OperationalDashboardFilters) {
  return fetchApiList({
    path: "/api/v1/dairy_kpi/milking/",
    filters,
    isItem: isMilkingApiRecord,
    context: "milking",
  });
}
