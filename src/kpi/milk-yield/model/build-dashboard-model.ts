import { addDays, format, parseISO } from "date-fns";
import type { OperationalDashboardFilters } from "@/shared/domain/dashboard-filters";
import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateColumns } from "@/shared/lib/date-range";
import { buildDateValueRecord } from "@/shared/reporting/date-value-record";
import { divideKnownValues, roundMetric, sumKnownValues } from "@/shared/reporting/metric-math";
import type {
  AdditionalMilkingApiRecord,
  CowApiRecord,
  MilkForCalvesOneCApiRecord,
  MilkingApiRecord,
  MilkYieldDashboardModel,
  MilkYieldMetricKey,
  MilkYieldRowVariant,
  MilkYieldTableRow,
  ReproductionApiRecord,
} from "./types";

type MilkYieldDefinition = {
  key: MilkYieldMetricKey;
  label: string;
  unit: string;
  level: 0 | 1;
  variant: MilkYieldRowVariant;
};

type MilkYieldDailyContext = {
  dmbRecords: Partial<Record<1 | 2 | 3, MilkingApiRecord>>;
  additionalRecord: AdditionalMilkingApiRecord | null;
  cowRecord: CowApiRecord | null;
  reproductionRecord: ReproductionApiRecord | null;
};

const DMB_NUMBERS = [1, 2, 3] as const;

const MILK_YIELD_ROW_DEFINITIONS: MilkYieldDefinition[] = [
  {
    key: "gross_daily_total",
    label: "Валовой надой суточный",
    unit: "кг",
    level: 0 as const,
    variant: "highlight",
  },
  {
    key: "daily_delta",
    label: "Изменение по сравнению с пред.днем",
    unit: "кг",
    level: 0 as const,
    variant: "emphasis",
  },
  ...DMB_NUMBERS.flatMap((dmbNumber) => [
    {
      key: `dmb_${dmbNumber}_total` as const,
      label: `надой на ДМБ${dmbNumber}`,
      unit: "кг",
      level: 0 as const,
      variant: "section" as const,
    },
    {
      key: `dmb_${dmbNumber}_first` as const,
      label: "1 дойка",
      unit: "кг",
      level: 1 as const,
      variant: "default" as const,
    },
    {
      key: `dmb_${dmbNumber}_second` as const,
      label: "2 дойка",
      unit: "кг",
      level: 1 as const,
      variant: "default" as const,
    },
    {
      key: `dmb_${dmbNumber}_third` as const,
      label: "3 дойка",
      unit: "кг",
      level: 1 as const,
      variant: "default" as const,
    },
    {
      key: `dmb_${dmbNumber}_cows` as const,
      label: `Всего коров на ДМБ${dmbNumber}`,
      unit: "гол",
      level: 0 as const,
      variant: "emphasis" as const,
    },
  ]),
  {
    key: "colostrum_total",
    label: "Надой молозиво",
    unit: "кг",
    level: 0 as const,
    variant: "section",
  },
  {
    key: "average_lact_days",
    label: "СРЕДНИЕ ДНИ В ЛАКТАЦИИ",
    unit: "дни",
    level: 0 as const,
    variant: "section",
  },
  {
    key: "per_milk_cow",
    label: "Надой на 1 д.к.",
    unit: "кг",
    level: 0 as const,
    variant: "section",
  },
  {
    key: "per_forage_cow",
    label: "Надой на 1 ф.к.",
    unit: "кг",
    level: 0 as const,
    variant: "section",
  },
  {
    key: "feed_calves",
    label: "Телята на выпойке",
    unit: "гол",
    level: 0 as const,
    variant: "section",
  },
  {
    key: "milk_for_calves",
    label: "Молоко на выпойку",
    unit: "кг",
    level: 0 as const,
    variant: "section",
  },
];

function buildMilkYieldDailyContextMap(input: {
  milkingRecords: readonly MilkingApiRecord[];
  additionalMilkingRecords: readonly AdditionalMilkingApiRecord[];
  cowRecords: readonly CowApiRecord[];
  reproductionRecords: readonly ReproductionApiRecord[];
  farm: OperationalDashboardFilters["farm"];
}) {
  const farmMilkingRecords = input.milkingRecords.filter((record) => record.farm === input.farm);
  const farmAdditionalRecords = input.additionalMilkingRecords.filter(
    (record) => record.farm === input.farm,
  );
  const farmCowRecords = input.cowRecords.filter((record) => record.farm === input.farm);
  const farmReproductionRecords = input.reproductionRecords.filter(
    (record) => record.farm === input.farm,
  );

  const contextMap = new Map<string, MilkYieldDailyContext>();

  for (const record of farmMilkingRecords) {
    const normalizedDate = normalizeApiDate(record.date);
    const currentContext = contextMap.get(normalizedDate) ?? {
      dmbRecords: {},
      additionalRecord: null,
      cowRecord: null,
      reproductionRecord: null,
    };

    if (record.dmb === 1 || record.dmb === 2 || record.dmb === 3) {
      currentContext.dmbRecords[record.dmb] = record;
    }

    contextMap.set(normalizedDate, currentContext);
  }

  for (const record of farmAdditionalRecords) {
    const normalizedDate = normalizeApiDate(record.date);
    const currentContext = contextMap.get(normalizedDate) ?? {
      dmbRecords: {},
      additionalRecord: null,
      cowRecord: null,
      reproductionRecord: null,
    };

    currentContext.additionalRecord = record;
    contextMap.set(normalizedDate, currentContext);
  }

  for (const record of farmCowRecords) {
    const normalizedDate = normalizeApiDate(record.date);
    const currentContext = contextMap.get(normalizedDate) ?? {
      dmbRecords: {},
      additionalRecord: null,
      cowRecord: null,
      reproductionRecord: null,
    };

    currentContext.cowRecord = record;
    contextMap.set(normalizedDate, currentContext);
  }

  for (const record of farmReproductionRecords) {
    const normalizedDate = normalizeApiDate(record.date);
    const currentContext = contextMap.get(normalizedDate) ?? {
      dmbRecords: {},
      additionalRecord: null,
      cowRecord: null,
      reproductionRecord: null,
    };

    currentContext.reproductionRecord = record;
    contextMap.set(normalizedDate, currentContext);
  }

  return {
    contextMap,
    hasMilkingData: farmMilkingRecords.length > 0,
  };
}

function getDmbTotal(record: MilkingApiRecord | undefined) {
  if (!record) {
    return null;
  }

  return sumKnownValues([record.first_milking, record.second_milking, record.third_milking]);
}

function getGrossDailyTotal(context: MilkYieldDailyContext | undefined) {
  return sumKnownValues(
    DMB_NUMBERS.map((dmbNumber) => getDmbTotal(context?.dmbRecords[dmbNumber])),
  );
}

function getTotalDmbCows(context: MilkYieldDailyContext | undefined) {
  return sumKnownValues(
    DMB_NUMBERS.map((dmbNumber) => context?.dmbRecords[dmbNumber]?.cows ?? null),
  );
}

function getColostrumTotal(context: MilkYieldDailyContext | undefined) {
  const calvingTotal = sumKnownValues([
    context?.reproductionRecord?.reproduction_heifers,
    context?.reproductionRecord?.reproduction_cows,
  ]);

  return calvingTotal == null ? null : roundMetric(calvingTotal * 6);
}

function buildMilkForCalvesByDate(input: {
  records: readonly MilkForCalvesOneCApiRecord[];
  farm: OperationalDashboardFilters["farm"];
}) {
  const recordsByDate = new Map<string, Array<number | null>>();

  for (const record of input.records) {
    if (record.farm_name !== input.farm) {
      continue;
    }

    const dateKey = normalizeApiDate(record.date_only);
    const values = recordsByDate.get(dateKey) ?? [];
    values.push(record.total_weight);
    recordsByDate.set(dateKey, values);
  }

  return new Map(
    Array.from(recordsByDate.entries()).map(([dateKey, values]) => [
      dateKey,
      sumKnownValues(values),
    ]),
  );
}

function getMetricValue(
  key: MilkYieldMetricKey,
  context: MilkYieldDailyContext | undefined,
  grossDailyTotal: number | null,
  previousGrossDailyTotal: number | null,
  milkForCalvesTotal: number | null,
) {
  if (key === "gross_daily_total") {
    return grossDailyTotal;
  }

  if (key === "daily_delta") {
    if (grossDailyTotal == null || previousGrossDailyTotal == null) {
      return null;
    }

    return roundMetric(grossDailyTotal - previousGrossDailyTotal);
  }

  if (key === "colostrum_total") {
    return getColostrumTotal(context);
  }

  if (key === "average_lact_days") {
    return context?.additionalRecord?.lact_days ?? null;
  }

  if (key === "per_milk_cow") {
    return divideKnownValues(grossDailyTotal, getTotalDmbCows(context));
  }

  if (key === "per_forage_cow") {
    return divideKnownValues(grossDailyTotal, context?.cowRecord?.only_cows ?? null);
  }

  if (key === "feed_calves") {
    return context?.additionalRecord?.feed_calves ?? null;
  }

  if (key === "milk_for_calves") {
    return milkForCalvesTotal;
  }

  const dmbMatch = key.match(
    /^dmb_(?<dmb>[123])(?:_(?<slot>first|second|third)|_(?<tail>total|cows))$/,
  );

  if (!dmbMatch?.groups?.dmb) {
    return null;
  }

  const dmbNumber = Number(dmbMatch.groups.dmb) as 1 | 2 | 3;
  const dmbRecord = context?.dmbRecords[dmbNumber];

  if (dmbMatch.groups.tail === "total") {
    return getDmbTotal(dmbRecord);
  }

  if (dmbMatch.groups.tail === "cows") {
    return dmbRecord?.cows ?? null;
  }

  switch (dmbMatch.groups.slot) {
    case "first":
      return dmbRecord?.first_milking ?? null;
    case "second":
      return dmbRecord?.second_milking ?? null;
    case "third":
      return dmbRecord?.third_milking ?? null;
    default:
      return null;
  }
}

function getPreviousDateColumn(dateColumn: string) {
  return format(addDays(parseISO(dateColumn), -1), "yyyy-MM-dd");
}

function calculatePositivePeriodAverage(
  values: readonly (number | null | undefined)[],
  roundToInteger: boolean,
) {
  const positiveValues = values.filter(
    (value): value is number => value != null && Number.isFinite(value) && value > 0,
  );

  if (positiveValues.length === 0) {
    return null;
  }

  const average = positiveValues.reduce((total, value) => total + value, 0) / positiveValues.length;
  return roundToInteger ? Math.round(average) : roundMetric(average);
}

function calculateWeightedPeriodValue(input: {
  dateColumns: readonly string[];
  getNumerator: (dateColumn: string) => number | null;
  getDenominator: (dateColumn: string) => number | null;
}) {
  const matched = input.dateColumns.flatMap((dateColumn) => {
    const numerator = input.getNumerator(dateColumn);
    const denominator = input.getDenominator(dateColumn);

    if (
      numerator == null ||
      !Number.isFinite(numerator) ||
      numerator <= 0 ||
      denominator == null ||
      !Number.isFinite(denominator) ||
      denominator <= 0
    ) {
      return [];
    }

    return [{ numerator, denominator }];
  });

  return divideKnownValues(
    sumKnownValues(matched.map(({ numerator }) => numerator)),
    sumKnownValues(matched.map(({ denominator }) => denominator)),
  );
}

export function buildMilkYieldDashboardModel(
  filters: OperationalDashboardFilters & {
    milkingRecords: readonly MilkingApiRecord[];
    additionalMilkingRecords: readonly AdditionalMilkingApiRecord[];
    milkForCalvesRecords: readonly MilkForCalvesOneCApiRecord[];
    cowRecords: readonly CowApiRecord[];
    reproductionRecords: readonly ReproductionApiRecord[];
  },
): MilkYieldDashboardModel {
  const dateColumns = buildDateColumns(filters.dateFrom, filters.dateTo);
  const { contextMap } = buildMilkYieldDailyContextMap(filters);
  const milkForCalvesByDate = buildMilkForCalvesByDate({
    records: filters.milkForCalvesRecords,
    farm: filters.farm,
  });
  const previousDateColumn = dateColumns[0] ? getPreviousDateColumn(dateColumns[0]) : null;
  const grossDailyTotalColumns = previousDateColumn
    ? [previousDateColumn, ...dateColumns]
    : dateColumns;
  const grossDailyTotals = new Map(
    grossDailyTotalColumns.map((dateColumn) => [
      dateColumn,
      getGrossDailyTotal(contextMap.get(dateColumn)),
    ]),
  );
  const hasMilkingData = dateColumns.some((dateColumn) =>
    DMB_NUMBERS.some((dmbNumber) => contextMap.get(dateColumn)?.dmbRecords[dmbNumber]),
  );

  const rows: MilkYieldTableRow[] = MILK_YIELD_ROW_DEFINITIONS.map((definition) => {
    const values = buildDateValueRecord(dateColumns, (dateColumn, index) => {
      const previousMetricDateColumn =
        index > 0
          ? (dateColumns[index - 1] ?? getPreviousDateColumn(dateColumn))
          : getPreviousDateColumn(dateColumn);

      return getMetricValue(
        definition.key,
        contextMap.get(dateColumn),
        grossDailyTotals.get(dateColumn) ?? null,
        grossDailyTotals.get(previousMetricDateColumn) ?? null,
        milkForCalvesByDate.get(dateColumn) ?? null,
      );
    });
    let periodAverage: number | null;

    if (definition.key === "daily_delta") {
      periodAverage = null;
    } else if (definition.key === "per_milk_cow") {
      periodAverage = calculateWeightedPeriodValue({
        dateColumns,
        getNumerator: (dateColumn) => grossDailyTotals.get(dateColumn) ?? null,
        getDenominator: (dateColumn) => getTotalDmbCows(contextMap.get(dateColumn)),
      });
    } else if (definition.key === "per_forage_cow") {
      periodAverage = calculateWeightedPeriodValue({
        dateColumns,
        getNumerator: (dateColumn) => grossDailyTotals.get(dateColumn) ?? null,
        getDenominator: (dateColumn) => contextMap.get(dateColumn)?.cowRecord?.only_cows ?? null,
      });
    } else {
      periodAverage = calculatePositivePeriodAverage(
        dateColumns.map((dateColumn) => values[dateColumn]),
        definition.unit === "гол",
      );
    }

    return {
      key: definition.key,
      label: definition.label,
      unit: definition.unit,
      level: definition.level,
      variant: definition.variant,
      values,
      periodAverage,
    };
  });

  return {
    farm: filters.farm,
    dateColumns,
    hasData: hasMilkingData,
    emptyTitle: hasMilkingData ? null : `Нет данных для МТК ${filters.farm} по выбранному периоду`,
    rows,
  };
}
