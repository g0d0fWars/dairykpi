import { createApiRecordGuard, unwrapApiList } from "@/shared/api/api-list-response";
import { fetchJson } from "@/shared/api/fetch-json";
import type { DashboardFilters, SelectableFarmName } from "@/shared/domain/dashboard-filters";
import type { TransferApiRecord, TransferMetricKey } from "../model/types";

const TRANSFER_FIELDS: TransferMetricKey[] = [
  "arsh_to_megaf",
  "nar_to_megaf",
  "serd_to_megaf",
  "arsh_to_serd",
  "nar_to_serd",
  "megaf_to_serd",
  "nar_to_arsh",
  "serd_to_arsh",
  "megaf_to_arsh",
  "arsh_to_nar",
  "serd_to_nar",
  "megaf_to_nar",
];

const TRANSFER_FARM_CODES: Record<SelectableFarmName, string> = {
  Аршиновка: "arsh",
  Сердобск: "serd",
  Наровчат: "nar",
  Мегаферма: "megaf",
};

const isTransferApiRecord = createApiRecordGuard<TransferApiRecord>({
  stringFields: ["date"],
  numberFields: ["id", ...TRANSFER_FIELDS],
});

function buildTransferApiUrl(filters: DashboardFilters) {
  const params = new URLSearchParams({
    date_from: filters.dateFrom,
    date_to: filters.dateTo,
    farm: TRANSFER_FARM_CODES[filters.farm],
  });

  return `/api/v1/dairy_kpi/transfer/?${params.toString()}`;
}

export async function fetchTransferRecords(filters: DashboardFilters) {
  const response = await fetchJson(buildTransferApiUrl(filters), {
    cache: "no-store",
  });

  return unwrapApiList(response, isTransferApiRecord, "transfer");
}
