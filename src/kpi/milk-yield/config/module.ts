import { createDashboardQueryOptions } from "@/shared/api/dashboard-query-options";
import { createCowRecordsQueryOptions } from "@/shared/api/fetch-cow-records";
import { createReproductionRecordsQueryOptions } from "@/shared/api/fetch-reproduction-records";
import {
  toOperationalDashboardFilters,
  type DashboardFilters,
} from "@/shared/domain/dashboard-filters";
import type { DashboardDataModuleDefinition } from "@/shared/reporting/module-definition";
import { fetchMilkYieldRecords } from "../api/fetch-records";
import { buildMilkYieldDashboardModel } from "../model/build-dashboard-model";
import { buildMilkYieldTableConfig } from "../model/build-table-config";
import type { MilkYieldDashboardModel } from "../model/types";

export const milkYieldModuleDefinition = {
  id: "milk-yield",
  title: "Надой",
  availability: "data" as const,
  createQuery(filters: DashboardFilters) {
    const operationalFilters = toOperationalDashboardFilters(filters, "Надой");

    return createDashboardQueryOptions({
      queryKey: ["milk-yield", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: ({ client }) =>
        fetchMilkYieldRecords(
          operationalFilters,
          () => client.ensureQueryData(createCowRecordsQueryOptions(operationalFilters)),
          () => client.ensureQueryData(createReproductionRecordsQueryOptions(operationalFilters)),
        ),
    });
  },
  buildModel({
    data,
    filters,
  }: {
    data: Awaited<ReturnType<typeof fetchMilkYieldRecords>> | undefined;
    filters: DashboardFilters;
  }) {
    const operationalFilters = toOperationalDashboardFilters(filters, "Надой");

    return buildMilkYieldDashboardModel({
      milkingRecords: data?.milkingRecords ?? [],
      additionalMilkingRecords: data?.additionalMilkingRecords ?? [],
      milkForCalvesRecords: data?.milkForCalvesRecords ?? [],
      cowRecords: data?.cowRecords ?? [],
      reproductionRecords: data?.reproductionRecords ?? [],
      ...operationalFilters,
    });
  },
  buildTableConfig: buildMilkYieldTableConfig,
} satisfies DashboardDataModuleDefinition<
  Awaited<ReturnType<typeof fetchMilkYieldRecords>>,
  MilkYieldDashboardModel
>;
