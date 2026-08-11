import { createDashboardQueryOptions } from "@/shared/api/dashboard-query-options";
import { fetchReproductionRecords } from "@/shared/api/fetch-reproduction-records";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { DashboardDataModuleDefinition } from "@/shared/reporting/module-definition";
import { buildReproductionDashboardModel } from "../model/build-dashboard-model";
import { buildReproductionTableConfig } from "../model/build-table-config";
import type { ReproductionDashboardModel } from "../model/types";

export const reproductionModuleDefinition = {
  id: "reproduction",
  title: "Воспроизводство стада",
  availability: "data" as const,
  createQuery(filters: DashboardFilters) {
    return createDashboardQueryOptions({
      queryKey: ["reproduction", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: () => fetchReproductionRecords(filters),
    });
  },
  buildModel({
    data,
    filters,
  }: {
    data: Awaited<ReturnType<typeof fetchReproductionRecords>> | undefined;
    filters: DashboardFilters;
  }) {
    return buildReproductionDashboardModel({
      records: data ?? [],
      ...filters,
    });
  },
  buildTableConfig: buildReproductionTableConfig,
} satisfies DashboardDataModuleDefinition<
  Awaited<ReturnType<typeof fetchReproductionRecords>>,
  ReproductionDashboardModel
>;
