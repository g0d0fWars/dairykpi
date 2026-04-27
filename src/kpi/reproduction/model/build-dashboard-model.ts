import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateColumns } from "@/shared/lib/date-range";
import type {
  ReproductionApiRecord,
  ReproductionDashboardModel,
  ReproductionMetricKey,
  ReproductionTableRow,
  ReproductionTrendSeries,
} from "./types";

const REPRODUCTION_METRICS: Array<{
  key: ReproductionMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
}> = [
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
  { key: "offspring_from_heifers_heifers", label: "телки", unit: "гол", level: 1 },
  { key: "offspring_from_heifers_bulls", label: "бычки", unit: "гол", level: 1 },
  { key: "offspring_from_cows_total", label: "Приплод от коров", unit: "гол", level: 0 },
  { key: "offspring_from_cows_heifers", label: "телки", unit: "гол", level: 1 },
  { key: "offspring_from_cows_bulls", label: "бычки", unit: "гол", level: 1 },
  { key: "stillbirth_total", label: "Мертворожденные", unit: "гол", level: 0 },
  { key: "stillbirth_heifers", label: "нетели", unit: "гол", level: 1 },
  { key: "stillbirth_cows", label: "коровы", unit: "гол", level: 1 },
  { key: "abort", label: "Аборт", unit: "гол", level: 0 },
];

function sumMetricValues(...values: Array<number | null | undefined>) {
  const hasKnownValue = values.some((value) => value != null);

  if (!hasKnownValue) {
    return null;
  }

  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

function getMetricValue(
  record: ReproductionApiRecord,
  metricKey: ReproductionMetricKey,
) {
  switch (metricKey) {
    case "preg_rate_cows":
      return record.preg_rate_cows;
    case "preg_rate_heifers":
      return record.preg_rate_heifers;
    case "conception_total":
      return sumMetricValues(record.conception_heifers, record.conception_cows);
    case "conception_heifers":
      return record.conception_heifers;
    case "conception_cows":
      return record.conception_cows;
    case "reproduction_total":
      return sumMetricValues(record.reproduction_heifers, record.reproduction_cows);
    case "reproduction_heifers":
      return record.reproduction_heifers;
    case "reproduction_cows":
      return record.reproduction_cows;
    case "offspring_total":
      return sumMetricValues(
        record.cows_from_heifers,
        record.cows_from_cows,
        record.bulls_from_heifers,
        record.bulls_from_cows,
      );
    case "offspring_heifers_total":
      return sumMetricValues(record.cows_from_heifers, record.cows_from_cows);
    case "offspring_bulls_total":
      return sumMetricValues(record.bulls_from_heifers, record.bulls_from_cows);
    case "offspring_from_heifers_total":
      return sumMetricValues(record.cows_from_heifers, record.bulls_from_heifers);
    case "offspring_from_heifers_heifers":
      return record.cows_from_heifers;
    case "offspring_from_heifers_bulls":
      return record.bulls_from_heifers;
    case "offspring_from_cows_total":
      return sumMetricValues(record.cows_from_cows, record.bulls_from_cows);
    case "offspring_from_cows_heifers":
      return record.cows_from_cows;
    case "offspring_from_cows_bulls":
      return record.bulls_from_cows;
    case "stillbirth_total":
      return sumMetricValues(record.dead_heifers, record.dead_cows);
    case "stillbirth_heifers":
      return record.dead_heifers;
    case "stillbirth_cows":
      return record.dead_cows;
    case "abort":
      return record.abort;
  }
}

export function buildReproductionDashboardModel(
  filters: DashboardFilters & { records: readonly ReproductionApiRecord[] },
): ReproductionDashboardModel {
  const dateColumns = buildDateColumns(filters.dateFrom, filters.dateTo);
  const farmRecords = filters.records.filter((record) => record.farm === filters.farm);
  const recordMap = new Map(
    farmRecords.map((record) => [normalizeApiDate(record.date), record]),
  );

  const rows: ReproductionTableRow[] = REPRODUCTION_METRICS.map((metric) => ({
    key: metric.key,
    label: metric.label,
    unit: metric.unit,
    level: metric.level,
    values: Object.fromEntries(
      dateColumns.map((dateColumn) => {
        const record = recordMap.get(dateColumn);
        return [
          dateColumn,
          record ? getMetricValue(record, metric.key) ?? null : null,
        ];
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

export function buildReproductionTrendSeries(
  model: ReproductionDashboardModel,
): ReproductionTrendSeries[] {
  let currentParent = "";

  return model.rows.map((row) => {
    if (row.level === 0) {
      currentParent = row.label;
    }

    return {
      id: row.key,
      name:
        row.level === 0 || !currentParent
          ? row.label
          : `${currentParent}: ${row.label}`,
      data: model.dateColumns.map((dateColumn) => row.values[dateColumn] ?? null),
    };
  });
}
