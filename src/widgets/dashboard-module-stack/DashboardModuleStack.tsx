import { memo } from "react";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { DashboardModuleHost } from "./DashboardModuleHost";
import type { DashboardModuleCardDefinition } from "./module-card-definition";

type DashboardModuleStackProps = {
  filters: DashboardFilters;
  modules: readonly DashboardModuleCardDefinition[];
};

export const DashboardModuleStack = memo(function DashboardModuleStack({
  filters,
  modules,
}: DashboardModuleStackProps) {
  return (
    <div data-testid="dashboard-module-stack" className="flex flex-col gap-6">
      {modules.map((definition) => (
        <DashboardModuleHost
          key={definition.id}
          definition={definition}
          filters={filters}
        />
      ))}
    </div>
  );
});
