import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateColumns } from "@/shared/lib/date-range";
import type {
  CullingApiRecord,
  CullingDashboardModel,
  CullingMetricKey,
  CullingRowVariant,
  CullingTableRow,
  CullingTrendSeries,
} from "./types";

const CULLING_METRICS: Array<{
  key: CullingMetricKey;
  label: string;
  unit: string;
  level: 0 | 1 | 2;
  variant: CullingRowVariant;
}> = [
  { key: "dead_total", label: "Падеж", unit: "гол", level: 0, variant: "section" },
  { key: "dead_cows", label: "коровы", unit: "гол", level: 1, variant: "default" },
  {
    key: "dead_fresh_cows",
    label: "новотел (до 60 дней лактации)",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  {
    key: "dead_no_bred",
    label: "низкопродуктивные, непригодные к воспроизводству (NO BRED)",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  {
    key: "dead_productive_cows",
    label: "продуктивные коровы (иные категории)",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  { key: "dead_pregnant_heifer", label: "нетели", unit: "гол", level: 1, variant: "default" },
  { key: "dead_heifers", label: "телки", unit: "гол", level: 1, variant: "default" },
  { key: "dead_bulls", label: "бычки", unit: "гол", level: 1, variant: "default" },
  { key: "culled_total", label: "Реализация КРС", unit: "гол", level: 0, variant: "section" },
  {
    key: "culled_cows",
    label: "коровы внеплановая выбраковка",
    unit: "гол",
    level: 1,
    variant: "emphasis",
  },
  {
    key: "culled_fresh_cows",
    label: "новотел (до 60 дней лактации)",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  {
    key: "culled_productive_cows",
    label: "иные продуктивные коровы",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  { key: "culled_no_bred", label: "no bred внеплановые", unit: "гол", level: 1, variant: "default" },
  {
    key: "planned_culled_cows_to_meat",
    label: "коровы плановая выбраковка на Мясокомбинат",
    unit: "гол",
    level: 1,
    variant: "highlight",
  },
  {
    key: "planned_culled_no_bred",
    label: "низкопродуктивные, непригодные к воспроизводству (NO BRED)",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  {
    key: "planned_culled_productive_cows",
    label: "продуктивные коровы (иные категории)",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  {
    key: "culled_pregnant_heifer",
    label: "нетель внеплановая выбраковка",
    unit: "гол",
    level: 1,
    variant: "default",
  },
  {
    key: "planned_culled_pregnant_heifer_to_meat",
    label: "нетели плановая выбраковка на Мясокомбинат",
    unit: "гол",
    level: 1,
    variant: "highlight",
  },
  {
    key: "culled_heifers",
    label: "телки (до 18мес)",
    unit: "гол",
    level: 1,
    variant: "emphasis",
  },
  { key: "culled_heifers_0_2", label: "в т.ч. телки 0-2", unit: "гол", level: 2, variant: "default" },
  { key: "culled_heifers_2_6", label: "в т.ч. телки 2-6", unit: "гол", level: 2, variant: "default" },
  { key: "culled_heifers_6_12", label: "в т.ч. телки 6-12", unit: "гол", level: 2, variant: "default" },
  { key: "culled_heifers_12_18", label: "в т.ч. телки 12-18", unit: "гол", level: 2, variant: "default" },
  { key: "culled_bulls", label: "бычки (до 12мес)", unit: "гол", level: 1, variant: "default" },
];

function getNumber(value: number | null | undefined) {
  return value ?? 0;
}

function getMetricValue(record: CullingApiRecord, metricKey: CullingMetricKey) {
  switch (metricKey) {
    case "dead_total":
      return (
        getNumber(record.dead_cows) +
        getNumber(record.dead_pregnant_heifer) +
        getNumber(record.dead_heifers) +
        getNumber(record.dead_bulls)
      );
    case "dead_productive_cows":
      return Math.max(
        getNumber(record.dead_cows) -
          getNumber(record.dead_fresh_cows) -
          getNumber(record.dead_no_bred),
        0,
      );
    case "culled_total":
      return (
        getNumber(record.culled_cows) +
        getNumber(record.culled_pregnant_heifer) +
        getNumber(record.culled_heifers) +
        getNumber(record.culled_bulls)
      );
    case "culled_productive_cows":
      return Math.max(
        getNumber(record.culled_cows) -
          getNumber(record.culled_fresh_cows) -
          getNumber(record.culled_no_bred),
        0,
      );
    case "planned_culled_cows_to_meat":
    case "planned_culled_no_bred":
    case "planned_culled_productive_cows":
    case "planned_culled_pregnant_heifer_to_meat":
    case "culled_heifers_0_2":
    case "culled_heifers_2_6":
    case "culled_heifers_6_12":
    case "culled_heifers_12_18":
      return null;
    default:
      return record[metricKey];
  }
}

export function buildCullingDashboardModel(
  filters: DashboardFilters & { records: readonly CullingApiRecord[] },
): CullingDashboardModel {
  const dateColumns = buildDateColumns(filters.dateFrom, filters.dateTo);
  const farmRecords = filters.records.filter((record) => record.farm === filters.farm);
  const recordMap = new Map(
    farmRecords.map((record) => [normalizeApiDate(record.date), record]),
  );

  const rows: CullingTableRow[] = CULLING_METRICS.map((metric) => ({
    key: metric.key,
    label: metric.label,
    unit: metric.unit,
    level: metric.level,
    variant: metric.variant,
    values: Object.fromEntries(
      dateColumns.map((dateColumn) => {
        const record = recordMap.get(dateColumn);
        return [dateColumn, record ? getMetricValue(record, metric.key) : null];
      }),
    ),
  }));

  return {
    farm: filters.farm,
    dateColumns,
    hasData: farmRecords.length > 0,
    emptyTitle:
      farmRecords.length > 0
        ? null
        : `Нет данных для МТК ${filters.farm} по выбранному периоду`,
    rows,
  };
}

export function buildCullingTrendSeries(
  model: CullingDashboardModel,
): CullingTrendSeries[] {
  return model.rows.map((row) => ({
    id: row.key,
    name: row.label,
    data: model.dateColumns.map((dateColumn) => row.values[dateColumn] ?? null),
  }));
}
