import { isApiRecord, unwrapApiList } from "@/shared/api/api-list-response";
import { fetchJson } from "@/shared/api/fetch-json";
import type { OperationalDashboardFilters } from "@/shared/domain/dashboard-filters";

export type MilkBalanceApiRecord = {
  id: number | null;
  date: string;
  farm: string;
  amount: number | null;
  edited: boolean | null;
};

export type MilkBalanceQueryFilters = OperationalDashboardFilters;

function isMilkBalanceApiRecord(value: unknown): value is MilkBalanceApiRecord {
  return (
    isApiRecord(value) &&
    (value.id === null || typeof value.id === "number") &&
    typeof value.date === "string" &&
    typeof value.farm === "string" &&
    (value.amount === null || typeof value.amount === "number") &&
    (value.edited === null || typeof value.edited === "boolean")
  );
}

function buildMilkBalanceApiUrl(filters: MilkBalanceQueryFilters) {
  const params = new URLSearchParams({
    farm: filters.farm,
    date_from: filters.dateFrom,
    date_to: filters.dateTo,
  });

  return `/api/v1/dairy_kpi/milk_balance/?${params.toString()}`;
}

export async function fetchMilkBalanceRecords(filters: MilkBalanceQueryFilters) {
  const response = await fetchJson(buildMilkBalanceApiUrl(filters), {
    cache: "no-store",
  });

  return unwrapApiList(response, isMilkBalanceApiRecord, "milk balance");
}
