import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { createDataModuleDefinition } from "@/shared/reporting/create-data-module-definition";
import { fetchReproductionRecords } from "../api/fetch-records";
import { buildReproductionDashboardModel } from "../model/build-dashboard-model";
import { buildReproductionTableConfig } from "../model/build-table-config";
import type { ReproductionDashboardModel } from "../model/types";

export const reproductionModuleDefinition = createDataModuleDefinition<
  Awaited<ReturnType<typeof fetchReproductionRecords>>,
  ReproductionDashboardModel
>({
  id: "reproduction",
  title: "Репродукция стада",
  availability: "data" as const,
  createQuery(filters: DashboardFilters) {
    return {
      queryKey: ["reproduction", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: () => fetchReproductionRecords(filters),
    };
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
});
