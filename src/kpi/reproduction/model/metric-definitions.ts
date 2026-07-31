import type { FarmName } from "@/shared/domain/dashboard-filters";
import type { DailyMetricDefinition } from "@/shared/reporting/daily-metric-model";
import type { ReproductionMetricKey } from "./types";

export type ReproductionMetricDefinition = DailyMetricDefinition<ReproductionMetricKey, 0 | 1>;

const OPERATIONAL_REPRODUCTION_METRICS: readonly ReproductionMetricDefinition[] = [
  { key: "preg_rate_cows", label: "Pregnancy rate Коровы", unit: "%", level: 0 },
  { key: "preg_rate_heifers", label: "Pregnancy rate Молодняк", unit: "%", level: 0 },
  { key: "conception_total", label: "Осеменение", unit: "гол", level: 0 },
  { key: "conception_heifers", label: "Телки", unit: "гол", level: 1 },
  { key: "conception_cows", label: "Коровы", unit: "гол", level: 1 },
  { key: "reproduction_total", label: "Отел", unit: "гол", level: 0 },
  { key: "reproduction_heifers", label: "нетели", unit: "гол", level: 1 },
  { key: "reproduction_cows", label: "коровы", unit: "гол", level: 1 },
  { key: "offspring_total", label: "Приплод", unit: "гол", level: 0 },
  { key: "offspring_heifers_total", label: "телки", unit: "гол", level: 1 },
  { key: "offspring_bulls_total", label: "бычки", unit: "гол", level: 1 },
  { key: "offspring_from_heifers_total", label: "Приплод от нетелей", unit: "гол", level: 0 },
  {
    key: "offspring_from_heifers_heifers",
    label: "телки",
    unit: "гол",
    level: 1,
  },
  {
    key: "offspring_from_heifers_bulls",
    label: "бычки",
    unit: "гол",
    level: 1,
  },
  { key: "offspring_from_cows_total", label: "Приплод от коров", unit: "гол", level: 0 },
  { key: "offspring_from_cows_heifers", label: "телки", unit: "гол", level: 1 },
  { key: "offspring_from_cows_bulls", label: "бычки", unit: "гол", level: 1 },
  { key: "stillbirth_total", label: "Мертворожденные", unit: "гол", level: 0 },
  { key: "stillbirth_bulls", label: "бычки", unit: "гол", level: 1 },
  { key: "stillbirth_heifers", label: "телочки", unit: "гол", level: 1 },
  { key: "abort", label: "Аборт", unit: "гол", level: 0 },
];

const MEGAFARM_REPRODUCTION_METRICS: readonly ReproductionMetricDefinition[] = [
  {
    key: "preg_rate_heifers",
    label: "Pregnancy rate Молодняк",
    unit: "%",
    level: 0,
  },
  {
    key: "conception_total",
    label: "Осеменение",
    unit: "гол",
    level: 0,
  },
  {
    key: "conception_heifers",
    label: "Телки",
    unit: "гол",
    level: 1,
  },
  { key: "abort", label: "Аборт", unit: "гол", level: 0 },
];

export function getReproductionMetricsForFarm(
  farm: FarmName,
): readonly ReproductionMetricDefinition[] {
  return farm === "Мегаферма" ? MEGAFARM_REPRODUCTION_METRICS : OPERATIONAL_REPRODUCTION_METRICS;
}
