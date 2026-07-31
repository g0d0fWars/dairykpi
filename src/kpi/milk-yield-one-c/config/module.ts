import {
  createDashboardQueryOptions,
  DASHBOARD_MANUAL_ENTRY_REFETCH_INTERVAL_MS,
} from "@/shared/api/dashboard-query-options";
import { createCowRecordsQueryOptions } from "@/shared/api/fetch-cow-records";
import {
  type DashboardFilters,
  toOperationalDashboardFilters,
} from "@/shared/domain/dashboard-filters";
import type { DashboardDataModuleDefinition } from "@/shared/reporting/module-definition";
import { fetchMilkYieldOneCDashboardRecords } from "../api/fetch-records";
import { buildMilkYieldOneCDashboardModel } from "../model/build-dashboard-model";
import { buildMilkYieldOneCTableConfig } from "../model/build-table-config";
import type { MilkYieldOneCDashboardModel } from "../model/types";

export const milkYieldOneCModuleDefinition = {
  id: "milk-yield-one-c",
  title: "Надой из 1С",
  availability: "data" as const,
  createQuery(filters: DashboardFilters) {
    const operationalFilters = toOperationalDashboardFilters(filters, "Надой из 1С");

    return createDashboardQueryOptions({
      queryKey: ["milk-yield-one-c", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: ({ client }) =>
        fetchMilkYieldOneCDashboardRecords(operationalFilters, () =>
          client.ensureQueryData(createCowRecordsQueryOptions(operationalFilters)),
        ),
      refetchInterval: DASHBOARD_MANUAL_ENTRY_REFETCH_INTERVAL_MS,
      refetchIntervalInBackground: true,
    });
  },
  buildModel({
    data,
    filters,
  }: {
    data: Awaited<ReturnType<typeof fetchMilkYieldOneCDashboardRecords>> | undefined;
    filters: DashboardFilters;
  }) {
    const operationalFilters = toOperationalDashboardFilters(filters, "Надой из 1С");

    return buildMilkYieldOneCDashboardModel({
      records: data?.records ?? [],
      milkingRecords: data?.milkingRecords ?? [],
      cowRecords: data?.cowRecords ?? [],
      ...operationalFilters,
    });
  },
  buildTableConfig: buildMilkYieldOneCTableConfig,
} satisfies DashboardDataModuleDefinition<
  Awaited<ReturnType<typeof fetchMilkYieldOneCDashboardRecords>>,
  MilkYieldOneCDashboardModel
>;
