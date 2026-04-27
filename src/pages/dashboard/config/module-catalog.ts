import { createElement } from "react";
import {
  createDashboardDataCardDefinition,
  type DashboardModuleCardDefinition,
} from "@/widgets/dashboard-module-stack/module-card-definition";
import { cullingModuleDefinition, CullingChart } from "@/kpi/culling";
import { healthModuleDefinition, HealthChart } from "@/kpi/health";
import { herdModuleDefinition, HerdChart } from "@/kpi/herd";
import { milkSalesModuleDefinition } from "@/kpi/milk-sales";
import { milkYieldModuleDefinition } from "@/kpi/milk-yield";
import {
  reproductionModuleDefinition,
  ReproductionChart,
} from "@/kpi/reproduction";
import { createComingSoonModule } from "./create-coming-soon-module";

export const dashboardModuleCatalog: DashboardModuleCardDefinition[] = [
  createDashboardDataCardDefinition(herdModuleDefinition, ({ model, isLoading }) =>
    createElement(HerdChart, { model, isLoading }),
  ),
  createDashboardDataCardDefinition(milkYieldModuleDefinition),
  createDashboardDataCardDefinition(milkSalesModuleDefinition),
  createDashboardDataCardDefinition(
    reproductionModuleDefinition,
    ({ model, isLoading }) =>
      createElement(ReproductionChart, { model, isLoading }),
  ),
  createDashboardDataCardDefinition(cullingModuleDefinition, ({ model, isLoading }) =>
    createElement(CullingChart, { model, isLoading }),
  ),
  createDashboardDataCardDefinition(healthModuleDefinition, ({ model, isLoading }) =>
    createElement(HealthChart, { model, isLoading }),
  ),
  createComingSoonModule({
    id: "transfer",
    title: "Трансфер",
  }),
];
