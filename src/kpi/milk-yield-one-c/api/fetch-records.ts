import { createApiRecordGuard } from "@/shared/api/api-list-response";
import { fetchApiList } from "@/shared/api/fetch-api-list";
import { fetchMilkingRecords } from "@/shared/api/fetch-milking-records";
import type { CowApiRecord } from "@/shared/domain/cow-record";
import type { OperationalDashboardFilters } from "@/shared/domain/dashboard-filters";
import type { MilkYieldOneCApiRecord } from "../model/types";

type CowRecordsLoader = () => Promise<CowApiRecord[]>;

const isMilkYieldOneCApiRecord = createApiRecordGuard<MilkYieldOneCApiRecord>({
  stringFields: ["date_only", "farm_name", "sort_group"],
  nullableNumberFields: ["total_weight"],
});

export async function fetchMilkYieldOneCRecords(filters: OperationalDashboardFilters) {
  return fetchApiList({
    path: "/api/v1/dairy_kpi/milking_one_c",
    filters,
    isItem: isMilkYieldOneCApiRecord,
    context: "1C milk yield",
    init: {
      cache: "no-store",
    },
  });
}

export async function fetchMilkYieldOneCDashboardRecords(
  filters: OperationalDashboardFilters,
  loadCowRecords: CowRecordsLoader,
) {
  const [records, milkingRecords, cowRecords] = await Promise.all([
    fetchMilkYieldOneCRecords(filters),
    fetchMilkingRecords(filters),
    loadCowRecords(),
  ]);

  return {
    records,
    milkingRecords,
    cowRecords,
  };
}
