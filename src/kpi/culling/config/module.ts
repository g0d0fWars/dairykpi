import { createDashboardQueryOptions } from "@/shared/api/dashboard-query-options";
import { fetchReproductionRecords } from "@/shared/api/fetch-reproduction-records";
import {
  type DashboardFilters,
  isOperationalFarmName,
  toOperationalDashboardFilters,
} from "@/shared/domain/dashboard-filters";
import type { DashboardDataModuleDefinition } from "@/shared/reporting/module-definition";
import { fetchCowSaleSummaryRecords, fetchCullingRecords } from "../api/fetch-records";
import { buildCullingDashboardModel, getCullingDataDateFrom } from "../model/build-dashboard-model";
import { buildCullingTableConfig } from "../model/build-table-config";
import type { CullingDashboardData, CullingDashboardModel } from "../model/types";

export const cullingModuleDefinition = {
  id: "losses-sales",
  title: "Падеж / Реализация КРС",
  display: {
    visualKey: "culling",
  },
  availability: "data" as const,
  createQuery(filters: DashboardFilters) {
    return createDashboardQueryOptions({
      queryKey: ["culling", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: async () => {
        if (!isOperationalFarmName(filters.farm)) {
          return {
            records: await fetchCullingRecords(filters),
            reproductionRecords: [],
            cowSaleRecords: [],
          };
        }

        const operationalFilters = toOperationalDashboardFilters(filters, "Падеж / Реализация КРС");
        const calculationFilters = {
          ...operationalFilters,
          dateFrom: getCullingDataDateFrom(operationalFilters.dateFrom),
        };
        const [records, reproductionRecords, cowSaleRecords] = await Promise.all([
          fetchCullingRecords(calculationFilters),
          fetchReproductionRecords(calculationFilters),
          fetchCowSaleSummaryRecords(calculationFilters),
        ]);

        return {
          records,
          reproductionRecords,
          cowSaleRecords,
        };
      },
    });
  },
  buildModel({
    data,
    filters,
  }: {
    data: CullingDashboardData | undefined;
    filters: DashboardFilters;
  }) {
    return buildCullingDashboardModel({
      records: data?.records ?? [],
      reproductionRecords: data?.reproductionRecords ?? [],
      cowSaleRecords: data?.cowSaleRecords ?? [],
      ...filters,
    });
  },
  buildTableConfig: buildCullingTableConfig,
} satisfies DashboardDataModuleDefinition<
  CullingDashboardData,
  CullingDashboardModel,
  Parameters<typeof buildCullingTableConfig>[1]
>;
