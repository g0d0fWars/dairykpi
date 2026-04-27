import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateColumns } from "@/shared/lib/date-range";
import type {
  CowApiRecord,
  HerdCompositionMetricKey,
  HerdDashboardModel,
  HerdMetricKey,
  HerdTableRow,
  HerdTrendChartData,
  HerdTrendSeries,
} from "./types";

const HERD_METRICS: Array<{
  key: HerdMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
}> = [
  { key: "total_cows", label: "Поголовье КРС-всего", unit: "гол", level: 0 },
  { key: "heifers_0_2", label: "Телки 0-2", unit: "гол", level: 1 },
  { key: "heifers_2_6", label: "Телки 2-6", unit: "гол", level: 1 },
  { key: "heifers_6_12", label: "Телки 6-12", unit: "гол", level: 1 },
  { key: "heifers_12_18", label: "Телки 12-18", unit: "гол", level: 1 },
  { key: "pregnant_heifer", label: "Нетели", unit: "гол", level: 0 },
  { key: "only_cows", label: "Коровы", unit: "гол", level: 0 },
  { key: "milk_cows", label: "Дойных коров", unit: "гол", level: 1 },
  { key: "dry_cows", label: "Коров в запуске", unit: "гол", level: 1 },
];

const HERD_COMPOSITION_METRICS: HerdCompositionMetricKey[] = HERD_METRICS.map(
  (metric) => metric.key,
);

export function buildHerdDashboardModel(
  filters: DashboardFilters & { records: readonly CowApiRecord[] },
): HerdDashboardModel {
  const dateColumns = buildDateColumns(filters.dateFrom, filters.dateTo);
  const farmRecords = filters.records.filter((record) => record.farm === filters.farm);
  const recordMap = new Map(
    farmRecords.map((record) => [normalizeApiDate(record.date), record]),
  );

  const rows: HerdTableRow[] = HERD_METRICS.map((metric) => ({
    key: metric.key,
    label: metric.label,
    unit: metric.unit,
    level: metric.level,
    values: Object.fromEntries(
      dateColumns.map((dateColumn) => [
        dateColumn,
        recordMap.get(dateColumn)?.[metric.key] ?? null,
      ]),
    ),
  }));

  return {
    farm: filters.farm,
    dateColumns,
    hasData: farmRecords.length > 0,
    emptyTitle:
      farmRecords.length > 0
        ? null
        : `Нет данных для МТК ${filters.farm} за выбранный период`,
    rows,
  };
}

export function buildHerdTrendSeries(model: HerdDashboardModel): HerdTrendSeries[] {
  const chartData = buildHerdTrendChartData(model);

  return chartData.composition.map((item) => ({
    id: item.id,
    name: item.name,
    data: item.percentages,
  }));
}

export function buildHerdTotalAxisBounds(values: Array<number | null>) {
  const numericValues = values.filter((value): value is number => value != null);

  if (numericValues.length === 0) {
    return {
      min: 0,
      max: 100,
    };
  }

  const minValue = Math.min(...numericValues);
  const maxValue = Math.max(...numericValues);

  if (minValue === maxValue) {
    const padding = Math.max(Math.round(Math.max(maxValue, 1) * 0.03), 10);

    return {
      min: Math.max(0, minValue - padding),
      max: maxValue + padding,
    };
  }

  const padding = Math.max(Math.round((maxValue - minValue) * 0.4), 10);

  return {
    min: Math.max(0, minValue - padding),
    max: maxValue + padding,
  };
}

function findFirstPositiveValueDateIndex(
  row: HerdTableRow,
  dateColumns: string[],
) {
  return dateColumns.findIndex((dateColumn) => {
    const value = row.values[dateColumn];
    return value != null && value > 0;
  });
}

export function buildHerdTrendChartData(
  model: HerdDashboardModel,
): HerdTrendChartData {
  const rowMap = new Map(model.rows.map((row) => [row.key, row]));
  const totalCowsRow = rowMap.get("total_cows");

  if (!totalCowsRow) {
    return {
      composition: [],
      totalHerd: {
        name: "",
        data: model.dateColumns.map(() => null),
      },
      totalHerdDelta: model.dateColumns.map(() => null),
    };
  }

  const totalHerd = {
    name: totalCowsRow.label,
    data: model.dateColumns.map(
      (dateColumn) => totalCowsRow.values[dateColumn] ?? null,
    ),
  };
  const totalHerdDelta = totalHerd.data.map((value, index) => {
    if (index === 0 || value == null) {
      return null;
    }

    const previousValue = totalHerd.data[index - 1];

    if (previousValue == null) {
      return null;
    }

    return value - previousValue;
  });
  const composition = HERD_COMPOSITION_METRICS.flatMap((metricKey) => {
    const row = rowMap.get(metricKey);

    if (!row) {
      return [];
    }

    const baselineDateIndex = findFirstPositiveValueDateIndex(row, model.dateColumns);
    const baselineDateColumn = model.dateColumns[baselineDateIndex];
    const baselineValue =
      baselineDateColumn == null ? null : row.values[baselineDateColumn];

    return [
      {
        id: metricKey,
        name: row.label,
        percentages: model.dateColumns.map((dateColumn) => {
          const totalCows = totalCowsRow.values[dateColumn];
          const metricValue = row.values[dateColumn];

          if (totalCows == null || totalCows <= 0 || metricValue == null) {
            return null;
          }

          return (metricValue / totalCows) * 100;
        }),
        indexPercentages: model.dateColumns.map((dateColumn, dateIndex) => {
          if (baselineDateIndex < 0 || dateIndex < baselineDateIndex) {
            return null;
          }

          const metricValue = row.values[dateColumn];

          if (baselineValue == null || baselineValue <= 0 || metricValue == null) {
            return null;
          }

          return (metricValue / baselineValue) * 100;
        }),
        values: model.dateColumns.map(
          (dateColumn) => row.values[dateColumn] ?? null,
        ),
      },
    ];
  });

  return {
    composition,
    totalHerd,
    totalHerdDelta,
  };
}
