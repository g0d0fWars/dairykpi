import type { FarmName } from "./dashboard-filters";

const FARM_LOCATION_LABELS: Record<FarmName, string> = {
  Аршиновка: "в Аршиновке",
  Сердобск: "в Сердобске",
  Наровчат: "в Наровчате",
  Мегаферма: "на Мегаферме",
};

export function getFarmLocationLabel(farm: FarmName) {
  return FARM_LOCATION_LABELS[farm];
}

export function formatFarmScopedTitle(title: string, farm: FarmName) {
  return `${title} ${getFarmLocationLabel(farm)}`;
}
