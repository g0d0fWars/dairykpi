import type { DailyMetricDefinition } from "@/shared/reporting/daily-metric-model";
import type { CullingApiRecord, CullingMetricKey, CullingRowVariant } from "./types";

type MegafarmCullingMetricDefinition = DailyMetricDefinition<CullingMetricKey, 0 | 1 | 2> & {
  variant: CullingRowVariant;
};

export const MEGAFARM_CULLING_METRICS: readonly MegafarmCullingMetricDefinition[] = [
  { key: "dead_total", label: "Падеж", unit: "гол", level: 0, variant: "section" },
  { key: "dead_heifers", label: "Телки", unit: "гол", level: 1, variant: "default" },
  { key: "dead_bulls", label: "Бычки", unit: "гол", level: 1, variant: "default" },
  {
    key: "culled_total",
    label: "Реализация КРС",
    unit: "гол",
    level: 0,
    variant: "section",
  },
  {
    key: "culled_pregnant_heifer",
    label: "Нетели",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  {
    key: "culled_heifers_0_2",
    label: "в т.ч. телки 0-2",
    unit: "гол",
    level: 2,
    variant: "default",
  },
  {
    key: "culled_heifers_2_6",
    label: "в т.ч. телки 2-6",
    unit: "гол",
    level: 2,
    variant: "default",
  },
  {
    key: "culled_heifers_6_12",
    label: "в т.ч. телки 6-12",
    unit: "гол",
    level: 2,
    variant: "default",
  },
  {
    key: "culled_heifers_12_18",
    label: "в т.ч. телки 12-18",
    unit: "гол",
    level: 2,
    variant: "default",
  },
];

function getNumber(value: number | null | undefined) {
  return value ?? 0;
}

export function getMegafarmCullingMetricValue(
  record: CullingApiRecord,
  metricKey: CullingMetricKey,
): number | null {
  switch (metricKey) {
    case "dead_total":
      return (
        getNumber(record.dead_heifers) +
        getNumber(record.dead_pregnant_heifer) +
        getNumber(record.dead_bulls)
      );
    case "culled_total":
      return null;
    case "dead_heifers":
    case "dead_bulls":
    case "culled_pregnant_heifer":
    case "culled_heifers_0_2":
    case "culled_heifers_2_6":
    case "culled_heifers_6_12":
    case "culled_heifers_12_18":
      return record[metricKey];
    default:
      return null;
  }
}
