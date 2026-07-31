import type {
  HerdAnalyticsCompositionItem,
  HerdAnalyticsCompositionItemId,
  HerdAnalyticsModel,
} from "../model/build-analytics-model";

const categoryColors: Record<HerdAnalyticsCompositionItemId, string> = {
  only_cows: "#16a34a",
  milk_cows: "#16a34a",
  dry_cows: "#65a30d",
  other_cows: "#86efac",
  pregnant_heifer: "#e11d48",
  heifers: "#2563eb",
  heifers_0_2: "#93c5fd",
  heifers_2_6: "#60a5fa",
  heifers_6_12: "#3b82f6",
  heifers_12_18: "#1d4ed8",
  other: "#f59e0b",
};

const numberFormatter = new Intl.NumberFormat("ru-RU");
const percentFormatter = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 1,
});

function formatHeads(value: number) {
  return `${numberFormatter.format(value)} гол`;
}

function formatPercent(value: number) {
  return `${percentFormatter.format(value)}%`;
}

function roundPercentage(value: number) {
  return Number(value.toFixed(2));
}

function getCompositionItemColor(itemId: HerdAnalyticsCompositionItemId) {
  return categoryColors[itemId];
}

function getCompositionTotal(analytics: HerdAnalyticsModel) {
  return (
    analytics.totalCows ?? analytics.compositionDetails.reduce((sum, item) => sum + item.value, 0)
  );
}

function buildCompositionSeriesData(analytics: HerdAnalyticsModel) {
  const childGroups = new Map<HerdAnalyticsCompositionItemId, HerdAnalyticsCompositionItem[]>();

  for (const item of analytics.compositionDetails) {
    if (!item.groupId || item.groupId === item.id) {
      continue;
    }

    const groupItems = childGroups.get(item.groupId) ?? [];
    groupItems.push(item);
    childGroups.set(item.groupId, groupItems);
  }

  return analytics.composition.map((item) => {
    const children = childGroups.get(item.id);

    return {
      id: item.id,
      name: item.name,
      value: item.value,
      itemStyle: {
        color: getCompositionItemColor(item.id),
      },
      children: children?.map((child) => ({
        id: child.id,
        name: child.name,
        value: child.value,
        itemStyle: {
          color: getCompositionItemColor(child.id),
        },
      })),
    };
  });
}

function buildTreemapLabelFormatter(analytics: HerdAnalyticsModel) {
  const total = getCompositionTotal(analytics);

  return (params: { name?: string; value?: number }) => {
    if (typeof params.value !== "number") {
      return params.name ?? "";
    }

    const percentage = total > 0 ? `\n${formatPercent((params.value / total) * 100)}` : "";

    return `${params.name ?? ""}\n${numberFormatter.format(params.value)} гол${percentage}`;
  };
}

type BuildHerdAnalyticsChartOptionsOptions = {
  trendSelectedNames?: Record<string, boolean>;
};

type TrendBandDataItem = {
  value: [number, number, number, number, number, number];
  style: {
    fill: string;
    opacity: number;
  };
};

function isTrendSeriesSelected(
  seriesName: string,
  selectedNames: Record<string, boolean> | undefined,
) {
  return selectedNames?.[seriesName] !== false;
}

function buildTrendMaxTotal(
  analytics: HerdAnalyticsModel,
  selectedNames: Record<string, boolean> | undefined,
) {
  const totals = analytics.dateColumns.map((_, dateIndex) =>
    analytics.trendSeries.reduce((sum, series) => {
      if (!isTrendSeriesSelected(series.name, selectedNames)) {
        return sum;
      }

      const value = series.values[dateIndex];

      return value == null || value <= 0 ? sum : sum + value;
    }, 0),
  );

  return Math.max(...totals, 0);
}

function calculateTrendPercentage(value: number | null, maxTotal: number) {
  if (value == null || value <= 0 || maxTotal <= 0) {
    return null;
  }

  return roundPercentage((value / maxTotal) * 100);
}

function buildTrendPercentageSeriesData(
  analytics: HerdAnalyticsModel,
  maxTotal: number,
  selectedNames: Record<string, boolean> | undefined,
) {
  const seriesData = analytics.trendSeries.map((series) =>
    series.values.map((value) => calculateTrendPercentage(value, maxTotal)),
  );

  analytics.dateColumns.forEach((_, dateIndex) => {
    const selectedSeriesIndexes = analytics.trendSeries.flatMap((series, seriesIndex) => {
      const value = series.values[dateIndex];

      return isTrendSeriesSelected(series.name, selectedNames) && value != null && value > 0
        ? [seriesIndex]
        : [];
    });
    const lastSelectedIndex = selectedSeriesIndexes[selectedSeriesIndexes.length - 1];

    if (lastSelectedIndex == null) {
      return;
    }

    const selectedRawTotal = selectedSeriesIndexes.reduce(
      (sum, seriesIndex) => sum + (analytics.trendSeries[seriesIndex]?.values[dateIndex] ?? 0),
      0,
    );
    const targetTotal = calculateTrendPercentage(selectedRawTotal, maxTotal);

    if (targetTotal == null) {
      return;
    }

    const previousRoundedTotal = selectedSeriesIndexes
      .slice(0, -1)
      .reduce((sum, seriesIndex) => sum + (seriesData[seriesIndex]?.[dateIndex] ?? 0), 0);

    const lastSeriesData = seriesData[lastSelectedIndex];

    if (lastSeriesData) {
      lastSeriesData[dateIndex] = roundPercentage(Math.max(targetTotal - previousRoundedTotal, 0));
    }
  });

  return seriesData;
}

function buildStackBandData(
  trendSeriesData: Array<Array<number | null>>,
  seriesIds: HerdAnalyticsCompositionItemId[],
): TrendBandDataItem[] {
  return trendSeriesData.flatMap((seriesData, seriesIndex) => {
    const previousSeriesData = trendSeriesData.slice(0, seriesIndex);
    const seriesId = seriesIds[seriesIndex] ?? "other";
    const fill = getCompositionItemColor(seriesId);

    return seriesData.slice(0, -1).flatMap((value, dateIndex) => {
      const nextValue = seriesData[dateIndex + 1];
      const hasCurrentValue = value != null && value > 0;
      const hasNextValue = nextValue != null && nextValue > 0;

      if (!hasCurrentValue && !hasNextValue) {
        return [];
      }

      const baseValue = previousSeriesData.reduce(
        (sum, previousData) => sum + (previousData[dateIndex] ?? 0),
        0,
      );
      const nextBaseValue = previousSeriesData.reduce(
        (sum, previousData) => sum + (previousData[dateIndex + 1] ?? 0),
        0,
      );

      return [
        {
          value: [
            dateIndex,
            roundPercentage(baseValue),
            roundPercentage(baseValue + (value ?? 0)),
            dateIndex + 1,
            roundPercentage(nextBaseValue),
            roundPercentage(nextBaseValue + (nextValue ?? 0)),
          ],
          style: {
            fill,
            opacity: 0.18,
          },
        },
      ];
    });
  });
}

type TrendBandRenderParams = {
  dataIndex: number;
};

type TrendBandRenderApi = {
  value: (dimension: number) => number;
  coord: (data: [string, number]) => [number, number];
};

function buildTrendBandRenderItem(dateColumns: string[], trendBandData: TrendBandDataItem[]) {
  return (params: TrendBandRenderParams, api: TrendBandRenderApi) => {
    const fromDate = dateColumns[api.value(0)];
    const bottomFrom = api.value(1);
    const topFrom = api.value(2);
    const toDate = dateColumns[api.value(3)];
    const bottomTo = api.value(4);
    const topTo = api.value(5);

    if (!fromDate || !toDate) {
      return null;
    }

    return {
      type: "polygon",
      shape: {
        points: [
          api.coord([fromDate, bottomFrom]),
          api.coord([fromDate, topFrom]),
          api.coord([toDate, topTo]),
          api.coord([toDate, bottomTo]),
        ],
      },
      style: trendBandData[params.dataIndex]?.style ?? {
        fill: "#94a3b8",
        opacity: 0.18,
      },
    };
  };
}

export function buildHerdAnalyticsChartOptions(
  analytics: HerdAnalyticsModel,
  options: BuildHerdAnalyticsChartOptionsOptions = {},
) {
  const hasLongTrendPeriod = analytics.dateColumns.length > 21;
  const trendSelectedNames = options.trendSelectedNames;
  const trendMaxTotal = buildTrendMaxTotal(analytics, trendSelectedNames);
  const trendSeriesData = buildTrendPercentageSeriesData(
    analytics,
    trendMaxTotal,
    trendSelectedNames,
  );
  const selectedTrendSeries = analytics.trendSeries.filter((series) =>
    isTrendSeriesSelected(series.name, trendSelectedNames),
  );
  const selectedTrendSeriesData = analytics.trendSeries.flatMap((series, seriesIndex) =>
    isTrendSeriesSelected(series.name, trendSelectedNames)
      ? [trendSeriesData[seriesIndex] ?? []]
      : [],
  );
  const selectedTrendSeriesIds = selectedTrendSeries.map((series) => series.id);
  const trendBandData = buildStackBandData(selectedTrendSeriesData, selectedTrendSeriesIds);
  const compositionOption = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item",
      confine: true,
      formatter: (params: { name?: string; value?: number }) => {
        const name = params.name ?? "";
        const value = typeof params.value === "number" ? formatHeads(params.value) : "";
        const total = getCompositionTotal(analytics);
        const percentage =
          typeof params.value === "number" && total > 0
            ? `<br/>${formatPercent((params.value / total) * 100)} от КРС`
            : "";

        return `${name}<br/>${value}${percentage}`;
      },
    },
    series: [
      {
        name: "Все группы",
        type: "treemap",
        top: 4,
        left: 4,
        right: 4,
        bottom: 36,
        roam: true,
        nodeClick: "zoomToNode",
        leafDepth: 1,
        itemStyle: {
          borderColor: "#ffffff",
          borderWidth: 2,
          gapWidth: 2,
        },
        visibleMin: 1,
        label: {
          show: true,
          color: "#ffffff",
          fontSize: 12,
          fontWeight: 800,
          lineHeight: 16,
          overflow: "truncate",
          formatter: buildTreemapLabelFormatter(analytics),
        },
        upperLabel: {
          show: true,
          height: 22,
          color: "#ffffff",
          fontSize: 12,
          fontWeight: 800,
        },
        breadcrumb: {
          show: true,
          bottom: 4,
          height: 24,
          itemStyle: {
            color: "#f8fafc",
            borderColor: "#cbd5e1",
            textStyle: {
              color: "#0f172a",
              fontWeight: 800,
            },
          },
        },
        emphasis: {
          focus: "descendant",
          itemStyle: {
            shadowBlur: 10,
            shadowColor: "rgba(15, 23, 42, 0.18)",
          },
        },
        data: buildCompositionSeriesData(analytics),
        levels: [
          {
            itemStyle: {
              borderColor: "#ffffff",
              borderWidth: 2,
              gapWidth: 2,
            },
          },
          {
            colorSaturation: [0.42, 0.64],
            itemStyle: {
              borderColor: "#ffffff",
              borderWidth: 2,
              gapWidth: 2,
            },
          },
        ],
      },
    ],
  };

  const trendOption = {
    backgroundColor: "transparent",
    color: analytics.trendSeries.map((series) => getCompositionItemColor(series.id)),
    tooltip: {
      trigger: "axis",
      confine: true,
      axisPointer: {
        type: "shadow",
      },
      valueFormatter: (value: number) => formatPercent(value),
    },
    legend: {
      bottom: 0,
      data: analytics.trendSeries.map((series) => series.name),
      selected: trendSelectedNames,
      selectedMode: true,
      itemWidth: 10,
      itemHeight: 10,
      textStyle: {
        color: "#334155",
        fontSize: 12,
        fontWeight: 600,
      },
    },
    grid: {
      left: 54,
      right: 18,
      top: 34,
      bottom: hasLongTrendPeriod ? 176 : 54,
    },
    dataZoom: hasLongTrendPeriod
      ? [
          {
            type: "inside",
            xAxisIndex: 0,
            filterMode: "none",
          },
          {
            type: "slider",
            xAxisIndex: 0,
            height: 38,
            bottom: 64,
            borderColor: "rgba(148, 163, 184, 0.45)",
            fillerColor: "rgba(37, 99, 235, 0.16)",
            handleSize: 24,
            moveHandleSize: 12,
            textStyle: {
              color: "#475569",
              fontSize: 12,
              fontWeight: 600,
            },
            filterMode: "none",
          },
        ]
      : undefined,
    xAxis: {
      type: "category",
      data: analytics.dateColumns,
      axisTick: {
        show: false,
      },
      axisLine: {
        lineStyle: {
          color: "#cbd5e1",
        },
      },
      axisLabel: {
        color: "#64748b",
        fontSize: 11,
        rotate: analytics.dateColumns.length > 10 ? 35 : 0,
      },
    },
    yAxis: {
      type: "value",
      name: "%",
      min: 0,
      max: 100,
      nameTextStyle: {
        color: "#64748b",
        fontWeight: 700,
      },
      splitLine: {
        lineStyle: {
          color: "rgba(148, 163, 184, 0.22)",
        },
      },
      axisLabel: {
        color: "#64748b",
        formatter: "{value}%",
      },
    },
    series: [
      {
        type: "custom",
        silent: true,
        z: 1,
        tooltip: {
          show: false,
        },
        renderItem: buildTrendBandRenderItem(analytics.dateColumns, trendBandData),
        data: trendBandData,
      },
      ...analytics.trendSeries.map((series, seriesIndex) => ({
        name: series.name,
        type: "bar",
        stack: "herd-share",
        barMaxWidth: 42,
        z: 2,
        label: {
          show: false,
        },
        emphasis: {
          focus: "series",
        },
        itemStyle: {
          color: getCompositionItemColor(series.id),
        },
        data: trendSeriesData[seriesIndex] ?? [],
      })),
    ],
  };

  return {
    compositionOption,
    trendOption,
  };
}
