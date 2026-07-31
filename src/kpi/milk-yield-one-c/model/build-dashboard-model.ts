import type { CowApiRecord } from "@/shared/domain/cow-record";
import type { OperationalDashboardFilters } from "@/shared/domain/dashboard-filters";
import type { MilkingApiRecord } from "@/shared/domain/milking-record";
import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateColumns } from "@/shared/lib/date-range";
import { buildDateValueRecord } from "@/shared/reporting/date-value-record";
import { divideKnownValues } from "@/shared/reporting/metric-math";
import type {
  MilkYieldOneCApiRecord,
  MilkYieldOneCDashboardModel,
  MilkYieldOneCMetricKey,
  MilkYieldOneCRowVariant,
  MilkYieldOneCTableRow,
} from "./types";

type MilkYieldOneCDefinition = {
  key: MilkYieldOneCMetricKey;
  label: string;
  unit: string;
  variant: MilkYieldOneCRowVariant;
  aliases: readonly string[];
};

const ROW_DEFINITIONS: MilkYieldOneCDefinition[] = [
  {
    key: "total",
    label: "Общий надой",
    unit: "кг",
    variant: "highlight",
    aliases: ["общий надой"],
  },
  {
    key: "premium",
    label: "Молоко высший сорт",
    unit: "кг",
    variant: "default",
    aliases: ["молоко высшего сорта", "молоко высший сорт", "высший сорт"],
  },
  {
    key: "sort-1",
    label: "Молоко 1 сорт",
    unit: "кг",
    variant: "default",
    aliases: ["молоко 1 сорта", "молоко 1 сорт", "1 сорт"],
  },
  {
    key: "sort-2",
    label: "Молоко 2 сорт",
    unit: "кг",
    variant: "default",
    aliases: ["молоко 2 сорта", "молоко 2 сорт", "2 сорт"],
  },
  {
    key: "unsorted",
    label: "Молоко несортовое",
    unit: "кг",
    variant: "default",
    aliases: ["молоко несортовое", "несортовое молоко", "несортовое"],
  },
  {
    key: "per_milk_cow",
    label: "Надой на 1 д.к.",
    unit: "кг",
    variant: "default",
    aliases: [],
  },
  {
    key: "per_forage_cow",
    label: "Надой на 1 ф.к.",
    unit: "кг",
    variant: "default",
    aliases: [],
  },
];

function normalizeSortGroup(sortGroup: string) {
  return sortGroup.trim().toLowerCase();
}

function getMetricKey(sortGroup: string): MilkYieldOneCMetricKey | null {
  const normalizedSortGroup = normalizeSortGroup(sortGroup);
  const definition = ROW_DEFINITIONS.find((row) =>
    row.aliases.some((alias) => alias === normalizedSortGroup),
  );

  return definition?.key ?? null;
}

function sumKnownValues(values: Array<number | null | undefined>) {
  const knownValues = values.filter((value): value is number => value != null);

  if (knownValues.length === 0) {
    return null;
  }

  return knownValues.reduce((total, value) => total + value, 0);
}

export function buildMilkYieldOneCDashboardModel(
  filters: OperationalDashboardFilters & {
    records: readonly MilkYieldOneCApiRecord[];
    milkingRecords: readonly MilkingApiRecord[];
    cowRecords: readonly CowApiRecord[];
  },
): MilkYieldOneCDashboardModel {
  const dateColumns = buildDateColumns(filters.dateFrom, filters.dateTo);
  const farmRecords = filters.records.filter((record) => record.farm_name === filters.farm);
  const recordsByDateAndMetric = new Map<string, Array<number | null>>();

  for (const record of farmRecords) {
    const metricKey = getMetricKey(record.sort_group);

    if (!metricKey) {
      continue;
    }

    const mapKey = `${normalizeApiDate(record.date_only)}|${metricKey}`;
    const values = recordsByDateAndMetric.get(mapKey) ?? [];
    values.push(record.total_weight);
    recordsByDateAndMetric.set(mapKey, values);
  }

  const milkingCowsByDate = new Map<string, Array<number | null>>();

  for (const record of filters.milkingRecords) {
    if (record.farm !== filters.farm) {
      continue;
    }

    const dateKey = normalizeApiDate(record.date);
    const values = milkingCowsByDate.get(dateKey) ?? [];
    values.push(record.cows);
    milkingCowsByDate.set(dateKey, values);
  }

  const forageCowsByDate = new Map(
    filters.cowRecords
      .filter((record) => record.farm === filters.farm)
      .map((record) => [normalizeApiDate(record.date), record.only_cows]),
  );

  function getRowValue(definition: MilkYieldOneCDefinition, dateColumn: string) {
    const totalMilk = sumKnownValues(recordsByDateAndMetric.get(`${dateColumn}|total`) ?? []);

    if (definition.key === "per_milk_cow") {
      return divideKnownValues(totalMilk, sumKnownValues(milkingCowsByDate.get(dateColumn) ?? []));
    }

    if (definition.key === "per_forage_cow") {
      return divideKnownValues(totalMilk, forageCowsByDate.get(dateColumn) ?? null);
    }

    return sumKnownValues(recordsByDateAndMetric.get(`${dateColumn}|${definition.key}`) ?? []);
  }

  const rows: MilkYieldOneCTableRow[] = ROW_DEFINITIONS.map((definition) => ({
    key: definition.key,
    label: definition.label,
    unit: definition.unit,
    level: definition.key === "per_milk_cow" || definition.key === "per_forage_cow" ? 1 : 0,
    variant: definition.variant,
    values: buildDateValueRecord(dateColumns, (dateColumn) => getRowValue(definition, dateColumn)),
  }));
  const hasData = dateColumns.some((dateColumn) =>
    ROW_DEFINITIONS.some((definition) =>
      recordsByDateAndMetric.has(`${dateColumn}|${definition.key}`),
    ),
  );

  return {
    farm: filters.farm,
    dateColumns,
    hasData,
    emptyTitle: hasData ? null : `Нет данных для МТК ${filters.farm} за выбранный период`,
    rows,
  };
}
