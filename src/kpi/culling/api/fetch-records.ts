import { createApiRecordGuard, isApiRecord } from "@/shared/api/api-list-response";
import { fetchApiList } from "@/shared/api/fetch-api-list";
import { fetchJson } from "@/shared/api/fetch-json";
import type {
  DashboardFilters,
  OperationalDashboardFilters,
} from "@/shared/domain/dashboard-filters";
import type { CowSaleSummaryApiRecord, CullingApiRecord } from "../model/types";

const CULLING_NUMBER_FIELDS = [
  "dead_cows",
  "dead_fresh_cows",
  "dead_no_bred",
  "dead_pregnant_heifer",
  "dead_heifers",
  "dead_bulls",
  "culled_cows",
  "culled_fresh_cows",
  "culled_no_bred",
  "culled_pregnant_heifer",
  "culled_heifers",
  "culled_heifers_0_2",
  "culled_heifers_2_6",
  "culled_heifers_6_12",
  "culled_heifers_12_18",
  "culled_bulls",
  "bulls_for_sale_balance",
] as const;

const isCullingApiRecord = createApiRecordGuard<CullingApiRecord>({
  numberFields: ["id"],
  stringFields: ["date", "farm"],
  nullableNumberFields: CULLING_NUMBER_FIELDS,
});

export async function fetchCullingRecords(filters: DashboardFilters) {
  return fetchApiList({
    path: "/api/v1/dairy_kpi/culling/",
    filters,
    isItem: isCullingApiRecord,
    context: "culling",
  });
}

const isCowSaleSummaryApiRecord = createApiRecordGuard<CowSaleSummaryApiRecord>({
  numberFields: ["planned_cows", "unplanned_cows"],
  stringFields: ["date", "farm"],
});

export async function fetchCowSaleSummaryRecords(filters: OperationalDashboardFilters) {
  return fetchApiList({
    path: "/api/v1/dairy_kpi/culling/cow-sales",
    filters,
    isItem: isCowSaleSummaryApiRecord,
    context: "culling cow sales",
  });
}

export type SaveBullsForSaleBalanceInput = {
  id: number | null;
  date: string;
  farm: string;
  amount: number | null;
};

export type SaveBullsForSaleBalanceResult = {
  id: number | null;
};

function getSavedBullsForSaleBalanceId(response: unknown, fallbackId: number | null) {
  if (isApiRecord(response) && typeof response.id === "number") {
    return response.id;
  }

  return fallbackId;
}

export async function saveBullsForSaleBalanceAmount(
  input: SaveBullsForSaleBalanceInput,
): Promise<SaveBullsForSaleBalanceResult> {
  const response = await fetchJson("/api/v1/dairy_kpi/culling/bulls-for-sale-balance", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return {
    id: getSavedBullsForSaleBalanceId(response, input.id),
  };
}
