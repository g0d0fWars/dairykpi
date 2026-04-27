import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { createDataModuleDefinition } from "@/shared/reporting/create-data-module-definition";
import { fetchMilkSalesRecords } from "../api/fetch-records";
import { buildMilkSalesDashboardModel } from "../model/build-dashboard-model";
import { buildMilkSalesTableConfig } from "../model/build-table-config";
import type { MilkSalesDashboardModel } from "../model/types";

export const milkSalesModuleDefinition = createDataModuleDefinition<
  Awaited<ReturnType<typeof fetchMilkSalesRecords>>,
  MilkSalesDashboardModel
>({
  id: "milk-sales",
  title: "Реализация молока",
  availability: "data" as const,
  createQuery(filters: DashboardFilters) {
    return {
      queryKey: ["milk-sales", filters.farm, filters.dateFrom, filters.dateTo] as const,
      queryFn: () => fetchMilkSalesRecords(filters),
    };
  },
  buildModel({ data, filters }) {
    return buildMilkSalesDashboardModel({
      records: data ?? [],
      ...filters,
    });
  },
  buildTableConfig: buildMilkSalesTableConfig,
});
