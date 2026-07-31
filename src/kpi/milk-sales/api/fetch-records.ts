import { createApiRecordGuard } from "@/shared/api/api-list-response";
import { fetchApiList } from "@/shared/api/fetch-api-list";
import type { OperationalDashboardFilters } from "@/shared/domain/dashboard-filters";
import type { MilkSalesApiRecord } from "../model/types";

const MILK_SALES_NUMBER_FIELDS = [
  "avg_bact_obs",
  "avg_fat",
  "avg_prot",
  "avg_somatic",
  "total_weight",
] as const;

const isMilkSalesApiRecord = createApiRecordGuard<MilkSalesApiRecord>({
  stringFields: ["date_only", "farm_name", "sort_group"],
  nullableNumberFields: MILK_SALES_NUMBER_FIELDS,
});

export async function fetchMilkSalesRecords(
  filters: OperationalDashboardFilters,
): Promise<MilkSalesApiRecord[]> {
  return fetchApiList({
    path: "/api/v1/dairy_kpi/sales",
    filters,
    isItem: isMilkSalesApiRecord,
    context: "milk sales",
    init: {
      cache: "no-store",
    },
  });
}
