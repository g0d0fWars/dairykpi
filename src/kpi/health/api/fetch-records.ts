import { createApiRecordGuard } from "@/shared/api/api-list-response";
import { fetchApiList } from "@/shared/api/fetch-api-list";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { HealthApiRecord } from "../model/types";

const HEALTH_NUMBER_FIELDS = [
  "cows_in_hospital",
  "lame_cows",
  "mast_cows",
  "mast_therapy",
  "mast_withdrawal",
  "mast_new_cases",
  "metrit",
  "another",
  "hospital_remove",
  "good_cows_withdrawal",
] as const;

const isHealthApiRecord = createApiRecordGuard<HealthApiRecord>({
  numberFields: ["id"],
  stringFields: ["date", "farm"],
  nullableNumberFields: HEALTH_NUMBER_FIELDS,
});

export async function fetchHealthRecords(filters: DashboardFilters) {
  return fetchApiList({
    path: "/api/v1/dairy_kpi/health/",
    filters,
    isItem: isHealthApiRecord,
    context: "health",
  });
}
