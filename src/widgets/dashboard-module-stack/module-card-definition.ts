import type { ReactNode } from "react";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type {
  DashboardDataModuleDefinition,
  DashboardModuleModelBase,
} from "@/shared/reporting/module-definition";
import type { ReportTableConfig } from "@/shared/reporting/table-config";

export type DashboardDataModuleCardDefinition = {
  id: string;
  title: string;
  availability: "data";
  createQuery: (filters: DashboardFilters) => {
    queryKey: readonly unknown[];
    queryFn: () => Promise<unknown>;
  };
  buildModel: (input: {
    data: unknown | undefined;
    filters: DashboardFilters;
  }) => DashboardModuleModelBase;
  buildTableConfig: (model: DashboardModuleModelBase) => ReportTableConfig;
  renderChart?: (input: {
    model: DashboardModuleModelBase;
    isLoading: boolean;
  }) => ReactNode;
};

export type DashboardPlaceholderModuleCardDefinition = {
  id: string;
  title: string;
  availability: "placeholder";
  renderPlaceholder: () => ReactNode;
};

export type DashboardModuleCardDefinition =
  | DashboardDataModuleCardDefinition
  | DashboardPlaceholderModuleCardDefinition;

export function createDashboardDataCardDefinition<
  TData,
  TModel extends DashboardModuleModelBase,
>(
  definition: DashboardDataModuleDefinition<TData, TModel>,
  renderChart?: (input: { model: TModel; isLoading: boolean }) => ReactNode,
): DashboardDataModuleCardDefinition {
  return {
    ...definition,
    createQuery(filters) {
      return definition.createQuery(filters);
    },
    buildModel(input) {
      return definition.buildModel({
        data: input.data as TData | undefined,
        filters: input.filters,
      });
    },
    buildTableConfig(model) {
      return definition.buildTableConfig(model as TModel);
    },
    renderChart: renderChart
      ? (input) =>
          renderChart({
            model: input.model as TModel,
            isLoading: input.isLoading,
          })
      : undefined,
  };
}
