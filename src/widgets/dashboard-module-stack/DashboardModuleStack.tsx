import { memo } from "react";
import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { DashboardModuleHost } from "./DashboardModuleHost";
import type {
  DashboardModuleCardDefinition,
  DashboardModuleQueryStateMap,
  DashboardTableConfigBuildContext,
} from "./module-card-definition";
import { getDashboardModuleAnchorId } from "./module-anchor";

type DashboardModuleStackProps = {
  filters: DashboardFilters;
  modules: readonly DashboardModuleCardDefinition[];
  permissions: DashboardTableConfigBuildContext["permissions"];
  moduleQueryStates?: DashboardModuleQueryStateMap;
};

export const DashboardModuleStack = memo(function DashboardModuleStack({
  filters,
  modules,
  permissions,
  moduleQueryStates,
}: DashboardModuleStackProps) {
  return (
    <div className="flex flex-col gap-5">
      {modules.map((definition) => (
        <section
          key={definition.id}
          id={getDashboardModuleAnchorId(definition.id)}
          className="scroll-mt-56"
        >
          <DashboardModuleHost
            definition={definition}
            filters={filters}
            permissions={permissions}
            queryState={moduleQueryStates?.[definition.id]}
          />
        </section>
      ))}
    </div>
  );
});
