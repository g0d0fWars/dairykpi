import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { createDataModuleDefinition } from "@/shared/reporting/create-data-module-definition";
import { fetchCullingRecords } from "../api/fetch-records";
import { buildCullingDashboardModel } from "../model/build-dashboard-model";
import { buildCullingTableConfig } from "../model/build-table-config";
import type { CullingDashboardModel } from "../model/types";

export const cullingModuleDefinition = createDataModuleDefinition<
  Awaited<ReturnType<typeof fetchCullingRecords>>,
  CullingDashboardModel
>({
  id: "losses-sales",
  title: "Падеж / Реализация КРС",
  availability: "data" as const,
  createQuery(filters: DashboardFilters) {
    return {
      queryKey: ["culling", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: () => fetchCullingRecords(filters),
    };
  },
  buildModel({
    data,
    filters,
  }: {
    data: Awaited<ReturnType<typeof fetchCullingRecords>> | undefined;
    filters: DashboardFilters;
  }) {
    return buildCullingDashboardModel({
      records: data ?? [],
      ...filters,
    });
  },
  buildTableConfig: buildCullingTableConfig,
});
