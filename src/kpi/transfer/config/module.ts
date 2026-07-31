import {
  DASHBOARD_MANUAL_ENTRY_REFETCH_INTERVAL_MS,
  createDashboardQueryOptions,
} from "@/shared/api/dashboard-query-options";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { DashboardDataModuleDefinition } from "@/shared/reporting/module-definition";
import { fetchTransferRecords } from "../api/fetch-records";
import { buildTransferDashboardModel } from "../model/build-dashboard-model";
import { buildTransferTableConfig } from "../model/build-table-config";
import type { TransferDashboardModel } from "../model/types";

export const transferModuleDefinition = {
  id: "transfer",
  title: "Трансфер",
  availability: "data" as const,
  createQuery(filters: DashboardFilters) {
    return createDashboardQueryOptions({
      queryKey: ["transfer", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: () => fetchTransferRecords(filters),
      refetchInterval: DASHBOARD_MANUAL_ENTRY_REFETCH_INTERVAL_MS,
      refetchIntervalInBackground: true,
    });
  },
  buildModel({
    data,
    filters,
  }: {
    data: Awaited<ReturnType<typeof fetchTransferRecords>> | undefined;
    filters: DashboardFilters;
  }) {
    return buildTransferDashboardModel({
      records: data ?? [],
      ...filters,
    });
  },
  buildTableConfig: buildTransferTableConfig,
} satisfies DashboardDataModuleDefinition<
  Awaited<ReturnType<typeof fetchTransferRecords>>,
  TransferDashboardModel
>;
