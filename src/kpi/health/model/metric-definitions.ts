import type { FarmName } from "@/shared/domain/dashboard-filters";
import type { DailyMetricDefinition } from "@/shared/reporting/daily-metric-model";
import type { HealthMetricKey } from "./types";

export type HealthMetricDefinition = DailyMetricDefinition<HealthMetricKey, 0 | 1>;

const OPERATIONAL_HEALTH_METRICS: readonly HealthMetricDefinition[] = [
  { key: "cows_in_hospital", label: "Всего коров в лечебнице", unit: "гол", level: 0 },
  { key: "lame_cows", label: "Количество хромых коров", unit: "гол", level: 0 },
  { key: "mast_cows", label: "Количество маститных коров, вкл.:", unit: "гол", level: 0 },
  { key: "mast_therapy", label: "в т.ч. маститных на лечении", unit: "гол", level: 1 },
  {
    key: "mast_withdrawal",
    label: "в т.ч. маститных на выводе антибиотиков",
    unit: "гол",
    level: 1,
  },
  { key: "mast_new_cases", label: "в т.ч. мастит новые случаи", unit: "гол", level: 1 },
  { key: "another", label: "Другое", unit: "гол", level: 0 },
  { key: "hospital_remove", label: "Выведено из лечебницы", unit: "гол", level: 0 },
  {
    key: "good_cows_withdrawal",
    label: "Здоровые, ждущие вывода антибиотиков",
    unit: "гол",
    level: 0,
  },
];

const MEGAFARM_HEALTH_METRICS: readonly HealthMetricDefinition[] = [
  {
    key: "cows_in_hospital",
    label: "Всего коров в лечебнице",
    unit: "гол",
    level: 0,
  },
];

export function getHealthMetricsForFarm(farm: FarmName): readonly HealthMetricDefinition[] {
  return farm === "Мегаферма" ? MEGAFARM_HEALTH_METRICS : OPERATIONAL_HEALTH_METRICS;
}
