import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { createDataModuleDefinition } from "@/shared/reporting/create-data-module-definition";
import { fetchMilkYieldRecords } from "../api/fetch-records";
import { buildMilkYieldDashboardModel } from "../model/build-dashboard-model";
import { buildMilkYieldTableConfig } from "../model/build-table-config";
import type { MilkYieldDashboardModel } from "../model/types";

export const milkYieldModuleDefinition = createDataModuleDefinition<
  Awaited<ReturnType<typeof fetchMilkYieldRecords>>,
  MilkYieldDashboardModel
>({
  id: "milk-yield",
  title: "Надой",
  availability: "data" as const,
  createQuery(filters: DashboardFilters) {
    return {
      queryKey: ["milk-yield", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: () => fetchMilkYieldRecords(filters),
    };
  },
  buildModel({
    data,
    filters,
  }: {
    data: Awaited<ReturnType<typeof fetchMilkYieldRecords>> | undefined;
    filters: DashboardFilters;
  }) {
    return buildMilkYieldDashboardModel({
      milkingRecords: data?.milkingRecords ?? [],
      additionalMilkingRecords: data?.additionalMilkingRecords ?? [],
      cowRecords: data?.cowRecords ?? [],
      ...filters,
    });
  },
  buildTableConfig: buildMilkYieldTableConfig,
});
