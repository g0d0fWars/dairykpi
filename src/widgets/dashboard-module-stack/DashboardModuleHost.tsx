import { memo, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardSectionCard } from "@/entities/dashboard-section/DashboardSectionCard";
import { ModuleTable } from "@/entities/module-table/ModuleTable";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import type {
  DashboardDataModuleCardDefinition,
  DashboardModuleCardDefinition,
  DashboardPlaceholderModuleCardDefinition,
} from "./module-card-definition";

type DashboardModuleHostProps = {
  definition: DashboardModuleCardDefinition;
  filters: DashboardFilters;
};

function PlaceholderModuleRenderer({
  definition,
}: {
  definition: DashboardPlaceholderModuleCardDefinition;
}) {
  return (
    <DashboardSectionCard
      title={definition.title}
      table={definition.renderPlaceholder()}
    />
  );
}

function DataModuleRenderer({
  definition,
  filters,
}: {
  definition: DashboardDataModuleCardDefinition;
  filters: DashboardFilters;
}) {
  const query = useQuery(definition.createQuery(filters));
  const model = useMemo(
    () =>
      definition.buildModel({
        data: query.data,
        filters,
      }),
    [
      definition,
      filters.farm,
      filters.dateFrom,
      filters.dateTo,
      query.data,
    ],
  );
  const tableConfig = useMemo(
    () => definition.buildTableConfig(model),
    [definition, model],
  );
  const chart = useMemo(
    () =>
      definition.renderChart?.({
        model,
        isLoading: query.isLoading,
      }),
    [definition, model, query.isLoading],
  );

  return (
    <DashboardSectionCard
      title={definition.title}
      error={query.error instanceof Error ? query.error.message : null}
      chart={chart}
      table={<ModuleTable config={tableConfig} isLoading={query.isLoading} />}
    />
  );
}

export const DashboardModuleHost = memo(function DashboardModuleHost({
  definition,
  filters,
}: DashboardModuleHostProps) {
  if (definition.availability === "placeholder") {
    return <PlaceholderModuleRenderer definition={definition} />;
  }

  return <DataModuleRenderer definition={definition} filters={filters} />;
});
