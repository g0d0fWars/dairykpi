import type { DashboardFilters } from "@/shared/domain/dashboard-filters";
import { normalizeApiDate } from "@/shared/lib/date-normalization";
import { buildDateColumns } from "@/shared/lib/date-range";
import {
  divideKnownValues,
  roundMetric,
  sumKnownValues,
} from "@/shared/reporting/metric-math";
import type {
  AdditionalMilkingApiRecord,
  CowApiRecord,
  MilkYieldDashboardModel,
  MilkYieldMetricKey,
  MilkYieldRowVariant,
  MilkYieldTableRow,
  MilkingApiRecord,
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
      key: `dmb_${dmbNumber}_first_vs` as const,
      label: "1 дойка ВС",
      unit: "кг",
      level: 1 as const,
      variant: "default" as const,
    },
    {
      key: `dmb_${dmbNumber}_first_unsorted` as const,
      label: "1 дойка несорт.",
      unit: "кг",
      level: 1 as const,
      variant: "default" as const,
    },
    {
      key: `dmb_${dmbNumber}_second_vs` as const,
      label: "2 дойка ВС",
      unit: "кг",
      level: 1 as const,
      variant: "default" as const,
    },
    {
      key: `dmb_${dmbNumber}_second_unsorted` as const,
      label: "2 дойка несорт.",
      unit: "кг",
      level: 1 as const,
      variant: "default" as const,
    },
    {
      key: `dmb_${dmbNumber}_third_vs` as const,
      label: "3 дойка ВС",
      unit: "кг",
      level: 1 as const,
      variant: "default" as const,
    },
    {
      key: `dmb_${dmbNumber}_third_unsorted` as const,
      label: "3 дойка несорт.",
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
    key: "unsorted_total",
    label: "Надой несортовое молоко",
    unit: "кг",
    level: 0 as const,
    variant: "section",
  },
  {
    key: "vs_total",
    label: "Надой ВС",
    unit: "кг",
    level: 0 as const,
    variant: "section",
  },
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
  farm: DashboardFilters["farm"];
}) {
  const farmMilkingRecords = input.milkingRecords.filter(
    (record) => record.farm === input.farm,
  );
  const farmAdditionalRecords = input.additionalMilkingRecords.filter(
    (record) => record.farm === input.farm,
  );
  const farmCowRecords = input.cowRecords.filter((record) => record.farm === input.farm);

  const contextMap = new Map<string, MilkYieldDailyContext>();

  for (const record of farmMilkingRecords) {
    const normalizedDate = normalizeApiDate(record.date);
    const currentContext = contextMap.get(normalizedDate) ?? {
      dmbRecords: {},
      additionalRecord: null,
      cowRecord: null,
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
    };

    currentContext.cowRecord = record;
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

  return sumKnownValues([
    record.first_milking,
    record.second_milking,
    record.third_milking,
  ]);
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

function getMetricValue(
  key: MilkYieldMetricKey,
  context: MilkYieldDailyContext | undefined,
  grossDailyTotal: number | null,
  previousGrossDailyTotal: number | null,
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

  if (key === "unsorted_total" || key === "vs_total" || key === "colostrum_total") {
    return null;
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
    return null;
  }

  const dmbMatch = key.match(
    /^dmb_(?<dmb>[123])(?:_(?<slot>first|second|third)_(?<bucket>vs|unsorted)|_(?<tail>total|cows))$/,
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

  if (dmbMatch.groups.bucket === "unsorted") {
    return null;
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

export function buildMilkYieldDashboardModel(
  filters: DashboardFilters & {
    milkingRecords: readonly MilkingApiRecord[];
    additionalMilkingRecords: readonly AdditionalMilkingApiRecord[];
    cowRecords: readonly CowApiRecord[];
  },
): MilkYieldDashboardModel {
  const dateColumns = buildDateColumns(filters.dateFrom, filters.dateTo);
  const { contextMap } = buildMilkYieldDailyContextMap(filters);
  const grossDailyTotals = new Map(
    dateColumns.map((dateColumn) => [
      dateColumn,
      getGrossDailyTotal(contextMap.get(dateColumn)),
    ]),
  );
  const hasMilkingData = dateColumns.some((dateColumn) =>
    DMB_NUMBERS.some((dmbNumber) => contextMap.get(dateColumn)?.dmbRecords[dmbNumber]),
  );

  const rows: MilkYieldTableRow[] = MILK_YIELD_ROW_DEFINITIONS.map((definition) => ({
    key: definition.key,
    label: definition.label,
    unit: definition.unit,
    level: definition.level,
    variant: definition.variant,
    values: Object.fromEntries(
      dateColumns.map((dateColumn, index) => [
        dateColumn,
        getMetricValue(
          definition.key,
          contextMap.get(dateColumn),
          grossDailyTotals.get(dateColumn) ?? null,
          index > 0 ? grossDailyTotals.get(dateColumns[index - 1]!) ?? null : null,
        ),
      ]),
    ),
  }));

  return {
    farm: filters.farm,
    dateColumns,
    hasData: hasMilkingData,
    emptyTitle: hasMilkingData
      ? null
      : `Нет данных для МТК ${filters.farm} по выбранному периоду`,
    rows,
  };
}
