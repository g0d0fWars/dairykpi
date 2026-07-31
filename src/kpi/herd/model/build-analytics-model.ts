import type { HerdDashboardModel, HerdMetricKey } from "./types";

const HEIFER_METRIC_KEYS: HerdMetricKey[] = [
  "heifers_0_2",
  "heifers_2_6",
  "heifers_6_12",
  "heifers_12_18",
];

export type HerdAnalyticsCategoryId = "only_cows" | "pregnant_heifer" | "heifers" | "other";
export type HerdAnalyticsCompositionItemId =
  | HerdAnalyticsCategoryId
  | "milk_cows"
  | "dry_cows"
  | "other_cows"
  | "heifers_0_2"
  | "heifers_2_6"
  | "heifers_6_12"
  | "heifers_12_18";

export type HerdAnalyticsSeries = {
  id: HerdAnalyticsCompositionItemId;
  name: string;
  values: Array<number | null>;
};

export type HerdAnalyticsCompositionItem = {
  id: HerdAnalyticsCompositionItemId;
  name: string;
  value: number;
  groupId?: HerdAnalyticsCategoryId;
};

export type HerdAnalyticsModel = {
  dateColumns: string[];
  compositionDate: string | null;
  totalCows: number | null;
  composition: HerdAnalyticsCompositionItem[];
  compositionDetails: HerdAnalyticsCompositionItem[];
  trendSeries: HerdAnalyticsSeries[];
  hasData: boolean;
};

type HerdRowMap = Map<HerdMetricKey, HerdDashboardModel["rows"][number]>;
type NullableCompositionItem = {
  id: HerdAnalyticsCompositionItemId;
  name: string;
  value: number | null;
  groupId?: HerdAnalyticsCategoryId;
};

const TREND_DETAIL_ITEM_ORDER: HerdAnalyticsCompositionItemId[] = [
  "heifers_0_2",
  "heifers_2_6",
  "heifers_6_12",
  "heifers_12_18",
  "pregnant_heifer",
  "milk_cows",
  "dry_cows",
  "other_cows",
  "only_cows",
  "heifers",
  "other",
];

function getMetricValue(rowMap: HerdRowMap, metricKey: HerdMetricKey, dateColumn: string) {
  return rowMap.get(metricKey)?.values[dateColumn] ?? null;
}

function sumMetricValues(rowMap: HerdRowMap, metricKeys: HerdMetricKey[], dateColumn: string) {
  let hasValue = false;
  let sum = 0;

  for (const metricKey of metricKeys) {
    const value = getMetricValue(rowMap, metricKey, dateColumn);

    if (value != null) {
      hasValue = true;
      sum += value;
    }
  }

  return hasValue ? sum : null;
}

function normalizePositiveValue(value: number | null) {
  if (value == null || value <= 0) {
    return null;
  }

  return value;
}

function buildMainCategoryValues(rowMap: HerdRowMap, dateColumn: string) {
  const cows = normalizePositiveValue(getMetricValue(rowMap, "only_cows", dateColumn));
  const pregnantHeifers = normalizePositiveValue(
    getMetricValue(rowMap, "pregnant_heifer", dateColumn),
  );
  const heifers = normalizePositiveValue(sumMetricValues(rowMap, HEIFER_METRIC_KEYS, dateColumn));
  const totalCows = normalizePositiveValue(getMetricValue(rowMap, "total_cows", dateColumn));
  let knownTotal = 0;

  for (const value of [cows, pregnantHeifers, heifers]) {
    knownTotal += value ?? 0;
  }

  const other =
    totalCows != null && totalCows > knownTotal
      ? Number((totalCows - knownTotal).toFixed(3))
      : null;

  return [
    { id: "only_cows", name: "Коровы", value: cows },
    { id: "pregnant_heifer", name: "Нетели", value: pregnantHeifers },
    { id: "heifers", name: "Телки", value: heifers },
    { id: "other", name: "Прочее", value: other },
  ] satisfies Array<{
    id: HerdAnalyticsCategoryId;
    name: string;
    value: number | null;
  }>;
}

function buildDetailCategoryValues(
  rowMap: HerdRowMap,
  dateColumn: string,
): NullableCompositionItem[] {
  const cows = normalizePositiveValue(getMetricValue(rowMap, "only_cows", dateColumn));
  const milkCows = normalizePositiveValue(getMetricValue(rowMap, "milk_cows", dateColumn));
  const dryCows = normalizePositiveValue(getMetricValue(rowMap, "dry_cows", dateColumn));
  const hasCowDetails = milkCows != null || dryCows != null;
  const knownCowDetails = (milkCows ?? 0) + (dryCows ?? 0);
  const otherCows =
    hasCowDetails && cows != null && cows > knownCowDetails
      ? Number((cows - knownCowDetails).toFixed(3))
      : null;
  const heiferDetails = [
    {
      id: "heifers_0_2",
      name: "Телки 0-2",
      value: normalizePositiveValue(getMetricValue(rowMap, "heifers_0_2", dateColumn)),
    },
    {
      id: "heifers_2_6",
      name: "Телки 2-6",
      value: normalizePositiveValue(getMetricValue(rowMap, "heifers_2_6", dateColumn)),
    },
    {
      id: "heifers_6_12",
      name: "Телки 6-12",
      value: normalizePositiveValue(getMetricValue(rowMap, "heifers_6_12", dateColumn)),
    },
    {
      id: "heifers_12_18",
      name: "Телки 12-18",
      value: normalizePositiveValue(getMetricValue(rowMap, "heifers_12_18", dateColumn)),
    },
  ] satisfies Array<{
    id: HerdAnalyticsCompositionItemId;
    name: string;
    value: number | null;
  }>;
  const hasHeiferDetails = heiferDetails.some((item) => item.value != null);
  const heifers = normalizePositiveValue(sumMetricValues(rowMap, HEIFER_METRIC_KEYS, dateColumn));
  const other = buildMainCategoryValues(rowMap, dateColumn).find((item) => item.id === "other");

  const cowDetails: NullableCompositionItem[] = hasCowDetails
    ? [
        { id: "milk_cows", name: "Дойные коровы", value: milkCows, groupId: "only_cows" },
        { id: "dry_cows", name: "Коровы в запуске", value: dryCows, groupId: "only_cows" },
        { id: "other_cows", name: "Остальные коровы", value: otherCows, groupId: "only_cows" },
      ]
    : [{ id: "only_cows", name: "Коровы", value: cows, groupId: "only_cows" }];
  const heiferCompositionDetails: NullableCompositionItem[] = hasHeiferDetails
    ? heiferDetails.map((item) => ({ ...item, groupId: "heifers" }))
    : [{ id: "heifers", name: "Телки", value: heifers, groupId: "heifers" }];

  return [
    ...cowDetails,
    {
      id: "pregnant_heifer",
      name: "Нетели",
      value: normalizePositiveValue(getMetricValue(rowMap, "pregnant_heifer", dateColumn)),
      groupId: "pregnant_heifer",
    },
    ...heiferCompositionDetails,
    { id: "other", name: "Прочее", value: other?.value ?? null, groupId: "other" },
  ];
}

function hasAnyCategoryValue(rowMap: HerdRowMap, dateColumn: string) {
  return buildMainCategoryValues(rowMap, dateColumn).some((category) => category.value != null);
}

function findLatestCompositionDate(rowMap: HerdRowMap, dateColumns: string[]) {
  for (let dateIndex = dateColumns.length - 1; dateIndex >= 0; dateIndex -= 1) {
    const dateColumn = dateColumns[dateIndex];

    if (dateColumn && hasAnyCategoryValue(rowMap, dateColumn)) {
      return dateColumn;
    }
  }

  return null;
}

function buildDetailedTrendSeries(rowMap: HerdRowMap, dateColumns: string[]) {
  const detailsByDate = dateColumns.map((dateColumn) =>
    buildDetailCategoryValues(rowMap, dateColumn),
  );
  const itemNames = new Map<HerdAnalyticsCompositionItemId, string>();

  for (const dateDetails of detailsByDate) {
    for (const item of dateDetails) {
      itemNames.set(item.id, item.name);
    }
  }

  return TREND_DETAIL_ITEM_ORDER.flatMap((itemId) => {
    const values = detailsByDate.map((dateDetails) => {
      const value = dateDetails.find((item) => item.id === itemId)?.value ?? null;

      return normalizePositiveValue(value);
    });

    if (!values.some((value) => value != null)) {
      return [];
    }

    return [
      {
        id: itemId,
        name: itemNames.get(itemId) ?? itemId,
        values,
      },
    ];
  });
}

export function buildHerdAnalyticsModel(model: HerdDashboardModel): HerdAnalyticsModel {
  const rowMap: HerdRowMap = new Map(model.rows.map((row) => [row.key, row]));
  const compositionDate = findLatestCompositionDate(rowMap, model.dateColumns);
  const composition =
    compositionDate == null
      ? []
      : buildMainCategoryValues(rowMap, compositionDate).flatMap((category) =>
          category.value == null ? [] : [{ ...category, value: category.value }],
        );
  const compositionTotal =
    composition.length > 0
      ? Number(composition.reduce((sum, category) => sum + category.value, 0).toFixed(3))
      : null;
  const totalCows =
    compositionDate == null
      ? null
      : (normalizePositiveValue(getMetricValue(rowMap, "total_cows", compositionDate)) ??
        compositionTotal);
  const compositionDetails =
    compositionDate == null
      ? []
      : buildDetailCategoryValues(rowMap, compositionDate).flatMap((category) =>
          category.value == null ? [] : [{ ...category, value: category.value }],
        );
  const trendSeries = buildDetailedTrendSeries(rowMap, model.dateColumns);

  return {
    dateColumns: model.dateColumns,
    compositionDate,
    totalCows,
    composition,
    compositionDetails,
    trendSeries,
    hasData:
      composition.length > 0 ||
      compositionDetails.length > 0 ||
      trendSeries.some((series) => series.values.some(Boolean)),
  };
}
