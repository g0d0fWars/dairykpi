import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import {
  buildDailyMetricModel,
  type DailyMetricDefinition,
} from "@/shared/reporting/daily-metric-model";
import type {
  CowApiRecord,
  HerdCompositionMetricKey,
  HerdDashboardModel,
  HerdMetricKey,
  HerdTableRow,
  HerdTrendChartData,
} from "./types";
import { calculateHerdPeriodAverage } from "./period-average";

const HERD_METRICS: Array<DailyMetricDefinition<HerdMetricKey, 0 | 1>> = [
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
  const model = buildDailyMetricModel({
    filters,
    records: filters.records,
    metrics: HERD_METRICS,
    getRecordDate: (record) => record.date,
    getRecordFarm: (record) => record.farm,
    getMetricValue: (record, metricKey) => record[metricKey] ?? null,
    createEmptyTitle: (farm) => `Нет данных для МТК ${farm} за выбранный период`,
  });

  return {
    ...model,
    rows: model.rows.map((row) => ({
      ...row,
      periodAverage: calculateHerdPeriodAverage(
        model.dateColumns.map((dateColumn) => row.values[dateColumn]),
      ),
    })),
  };
}

function findFirstPositiveValueDateIndex(row: HerdTableRow, dateColumns: string[]) {
  return dateColumns.findIndex((dateColumn) => {
    const value = row.values[dateColumn];
    return value != null && value > 0;
  });
}

export function buildHerdTrendChartData(model: HerdDashboardModel): HerdTrendChartData {
  const rowMap = new Map(model.rows.map((row) => [row.key, row]));
  const totalCowsRow = rowMap.get("total_cows");

  if (!totalCowsRow) {
    return {
      composition: [],
    };
  }

  const composition = HERD_COMPOSITION_METRICS.flatMap((metricKey) => {
    const row = rowMap.get(metricKey);

    if (!row) {
      return [];
    }

    const baselineDateIndex = findFirstPositiveValueDateIndex(row, model.dateColumns);
    const baselineDateColumn = model.dateColumns[baselineDateIndex];
    const baselineValue = baselineDateColumn == null ? null : row.values[baselineDateColumn];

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
        values: model.dateColumns.map((dateColumn) => row.values[dateColumn] ?? null),
      },
    ];
  });

  return {
    composition,
  };
}
