import { memo, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardSectionCard } from "@/entities/dashboard-section/DashboardSectionCard";
import { ModuleTable } from "@/entities/module-table/ModuleTable";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { formatFarmScopedTitle } from "@/shared/domain/farm-location-label";
import type {
  DashboardDataModuleCardDefinition,
  DashboardDataModuleQueryState,
  DashboardModuleCardDefinition,
  DashboardPlaceholderModuleCardDefinition,
  DashboardTableConfigBuildContext,
} from "./module-card-definition";

type DashboardModuleHostProps = {
  definition: DashboardModuleCardDefinition;
  filters: DashboardFilters;
  permissions: DashboardTableConfigBuildContext["permissions"];
  queryState?: DashboardDataModuleQueryState;
};

function PlaceholderModuleRenderer({
  definition,
  filters,
}: {
  definition: DashboardPlaceholderModuleCardDefinition;
  filters: DashboardFilters;
}) {
  return (
    <DashboardSectionCard
      title={formatFarmScopedTitle(definition.title, filters.farm)}
      moduleId={definition.id}
      display={definition.display}
      table={definition.renderPlaceholder()}
    />
  );
}

function DataModuleRenderer({
  definition,
  filters,
  permissions,
  queryState,
}: {
  definition: DashboardDataModuleCardDefinition;
  filters: DashboardFilters;
  permissions: DashboardTableConfigBuildContext["permissions"];
  queryState?: DashboardDataModuleQueryState;
}) {
  const queryClient = useQueryClient();
  const resolvedQueryState = queryState ?? {
    data: undefined,
    error: null,
    isFetching: false,
    isLoading: true,
  };
  const title = formatFarmScopedTitle(definition.title, filters.farm);
  const model = useMemo(
    () =>
      definition.buildModel({
        data: resolvedQueryState.data,
        filters: {
          farm: filters.farm,
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
        },
      }),
    [definition, filters.farm, filters.dateFrom, filters.dateTo, resolvedQueryState.data],
  );
  const tableConfig = useMemo(
    () => definition.buildTableConfig(model, { queryClient, permissions }),
    [definition, model, queryClient, permissions],
  );
  const chart = useMemo(
    () =>
      definition.renderChart?.({
        model,
        isLoading: resolvedQueryState.isLoading,
      }),
    [definition, model, resolvedQueryState.isLoading],
  );

  return (
    <DashboardSectionCard
      title={title}
      moduleId={definition.id}
      display={definition.display}
      error={resolvedQueryState.error instanceof Error ? resolvedQueryState.error.message : null}
      chart={chart}
      table={<ModuleTable config={tableConfig} isLoading={resolvedQueryState.isLoading} />}
    />
  );
}

export const DashboardModuleHost = memo(function DashboardModuleHost({
  definition,
  filters,
  permissions,
  queryState,
}: DashboardModuleHostProps) {
  if (definition.availability === "placeholder") {
    return <PlaceholderModuleRenderer definition={definition} filters={filters} />;
  }

  return (
    <DataModuleRenderer
      definition={definition}
      filters={filters}
      permissions={permissions}
      queryState={queryState}
    />
  );
});
