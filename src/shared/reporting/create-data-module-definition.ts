import type {
  DashboardDataModuleDefinition,
  DashboardModuleModelBase,
} from "./module-definition";

export function createDataModuleDefinition<
  TData,
  TModel extends DashboardModuleModelBase,
>(
  definition: DashboardDataModuleDefinition<TData, TModel>,
): DashboardDataModuleDefinition<TData, TModel> {
  return definition;
}
