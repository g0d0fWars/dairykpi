import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type { ReportTableConfig } from "@/shared/reporting/table-config";

export type DashboardModuleModelBase = {
  hasData: boolean;
  emptyTitle: string | null;
};

export type DashboardDataModuleDefinition<
  TData = unknown,
  TModel extends DashboardModuleModelBase = DashboardModuleModelBase,
> = {
  id: string;
  title: string;
  availability: "data";
  createQuery: (filters: DashboardFilters) => {
    queryKey: readonly unknown[];
    queryFn: () => Promise<TData>;
  };
  buildModel: (input: {
    data: TData | undefined;
    filters: DashboardFilters;
  }) => TModel;
  buildTableConfig: (model: TModel) => ReportTableConfig;
};
