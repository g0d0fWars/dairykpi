import { createApiRecordGuard } from "@/shared/api/api-list-response";
import { fetchApiList } from "@/shared/api/fetch-api-list";
import { fetchMilkingRecords } from "@/shared/api/fetch-milking-records";
import type { CowApiRecord } from "@/shared/domain/cow-record";
import type { OperationalDashboardFilters } from "@/shared/domain/dashboard-filters";
import type { AdditionalMilkingApiRecord, MilkingApiRecord } from "@/shared/domain/milking-record";
import type { ReproductionApiRecord } from "@/shared/domain/reproduction-record";
import { addDays, format, parseISO } from "date-fns";
import type { MilkForCalvesOneCApiRecord } from "../model/types";

const ADDITIONAL_MILKING_NUMBER_FIELDS = ["feed_calves", "lact_days"] as const;
const MILK_FOR_CALVES_ONE_C_NUMBER_FIELDS = ["total_weight"] as const;
type CowRecordsLoader = () => Promise<CowApiRecord[]>;
type ReproductionRecordsLoader = () => Promise<ReproductionApiRecord[]>;

function includePreviousDateFrom(
  filters: OperationalDashboardFilters,
): OperationalDashboardFilters {
  return {
    ...filters,
    dateFrom: format(addDays(parseISO(filters.dateFrom), -1), "yyyy-MM-dd"),
  };
}

const isAdditionalMilkingApiRecord = createApiRecordGuard<AdditionalMilkingApiRecord>({
  numberFields: ["id"],
  stringFields: ["date", "farm"],
  nullableNumberFields: ADDITIONAL_MILKING_NUMBER_FIELDS,
});

const isMilkForCalvesOneCApiRecord = createApiRecordGuard<MilkForCalvesOneCApiRecord>({
  stringFields: ["date_only", "farm_name"],
  nullableNumberFields: MILK_FOR_CALVES_ONE_C_NUMBER_FIELDS,
});

async function fetchAdditionalMilkingRecords(filters: OperationalDashboardFilters) {
  return fetchApiList({
    path: "/api/v1/dairy_kpi/additional_milking/",
    filters,
    isItem: isAdditionalMilkingApiRecord,
    context: "additional milking",
  });
}

export async function fetchMilkForCalvesOneCRecords(filters: OperationalDashboardFilters) {
  return fetchApiList({
    path: "/api/v1/dairy_kpi/milk_for_calves_one_c",
    filters,
    isItem: isMilkForCalvesOneCApiRecord,
    context: "1C milk for calves",
    init: {
      cache: "no-store",
    },
  });
}

export async function fetchMilkYieldRecords(
  filters: OperationalDashboardFilters,
  loadCowRecords: CowRecordsLoader,
  loadReproductionRecords: ReproductionRecordsLoader,
): Promise<{
  milkingRecords: MilkingApiRecord[];
  additionalMilkingRecords: AdditionalMilkingApiRecord[];
  milkForCalvesRecords: MilkForCalvesOneCApiRecord[];
  cowRecords: CowApiRecord[];
  reproductionRecords: ReproductionApiRecord[];
}> {
  const [
    milkingRecords,
    additionalMilkingRecords,
    milkForCalvesRecords,
    cowRecords,
    reproductionRecords,
  ] = await Promise.all([
    fetchMilkingRecords(includePreviousDateFrom(filters)),
    fetchAdditionalMilkingRecords(filters),
    fetchMilkForCalvesOneCRecords(filters),
    loadCowRecords(),
    loadReproductionRecords(),
  ]);

  return {
    milkingRecords,
    additionalMilkingRecords,
    milkForCalvesRecords,
    cowRecords,
    reproductionRecords,
  };
}
