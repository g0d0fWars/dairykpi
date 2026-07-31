import { buildHerdTrendChartData } from "../model/build-dashboard-model";
import type { HerdDashboardModel } from "../model/types";

type HeatmapPoint = [dateIndex: number, categoryIndex: number, deltaPercent: number];
type HeatmapSeriesDataItem = {
  value: HeatmapPoint;
};
type HerdTrendChartData = ReturnType<typeof buildHerdTrendChartData>;
type HerdTrendCompositionItem = HerdTrendChartData["composition"][number];

const numberFormatter = new Intl.NumberFormat("ru-RU");
const FULL_HEATMAP_LABEL_DATE_LIMIT = 10;
const COMPACT_HEATMAP_LABEL_DATE_LIMIT = 31;

function formatHeads(value: number) {
  return `${numberFormatter.format(value)} гол`;
}

function formatHeadsLabel(value: number) {
  return numberFormatter.format(value);
}

function formatDelta(value: number) {
  const roundedValue = Number(value.toFixed(1));

  if (Object.is(roundedValue, -0) || roundedValue === 0) {
    return "0.0%";
  }

  const sign = roundedValue > 0 ? "+" : "";
  return `${sign}${roundedValue.toFixed(1)}%`;
}

function formatCompactDelta(value: number) {
  const roundedValue = Math.round(value);

  if (Object.is(roundedValue, -0) || roundedValue === 0) {
    return "0%";
  }

  const sign = roundedValue > 0 ? "+" : "";
  return `${sign}${roundedValue}%`;
}

function formatChangeFromStart(deltaValue: number) {
  return `${formatDelta(deltaValue)} к 1-му дню`;
}

function buildHeatmapDeltaBounds(values: number[]) {
  if (values.length === 0) {
    return {
      min: -2,
      max: 2,
    };
  }

  const maxAbsoluteValue = Math.max(...values.map((value) => Math.abs(value)));
  const paddedBound = Math.max(maxAbsoluteValue * 1.15, 1);
  const roundedBound = Math.ceil(paddedBound * 10) / 10;

  return {
    min: -roundedBound,
    max: roundedBound,
  };
}

function getCompositionBaselineDateIndex(item: HerdTrendCompositionItem) {
  return item.indexPercentages.findIndex((value) => value != null);
}

function buildHerdTrendHeatmapMeta(model: HerdDashboardModel) {
  const chartData = buildHerdTrendChartData(model);
  const categoryNames = chartData.composition.map((item) => item.name);
  const heatmapData: HeatmapPoint[] = chartData.composition.flatMap((item, categoryIndex) =>
    item.indexPercentages.flatMap((indexValue, dateIndex) => {
      if (indexValue == null) {
        return [];
      }

      const deltaPercent = Number((indexValue - 100).toFixed(1));
      return [[dateIndex, categoryIndex, deltaPercent] as HeatmapPoint];
    }),
  );
  return {
    chartData,
    categoryNames,
    heatmapData,
  };
}

function buildHeatmapSeriesData(heatmapData: HeatmapPoint[]): HeatmapSeriesDataItem[] {
  return heatmapData.map((value) => ({ value }));
}

function formatHeatmapCellLabel({
  point,
  chartData,
  isCompact,
}: {
  point: HeatmapPoint | undefined;
  chartData: HerdTrendChartData;
  isCompact: boolean;
}) {
  if (!Array.isArray(point)) {
    return "";
  }

  const [dateIndex, categoryIndex, deltaPercent] = point;
  const compositionItem = chartData.composition[categoryIndex];
  const value = compositionItem?.values[dateIndex];
  const isBaselineDate =
    compositionItem && dateIndex === getCompositionBaselineDateIndex(compositionItem);

  if (isCompact) {
    return isBaselineDate ? "100%" : formatCompactDelta(deltaPercent);
  }

  if (isBaselineDate && value != null) {
    return formatHeadsLabel(value);
  }

  return formatDelta(deltaPercent);
}

export function buildHerdTrendChartOption(model: HerdDashboardModel) {
  const { chartData, categoryNames, heatmapData } = buildHerdTrendHeatmapMeta(model);
  const deltaBounds = buildHeatmapDeltaBounds(
    heatmapData.map(([, , deltaPercent]) => deltaPercent),
  );
  const isCompactLabels = model.dateColumns.length > FULL_HEATMAP_LABEL_DATE_LIMIT;
  const shouldShowLabels = model.dateColumns.length <= COMPACT_HEATMAP_LABEL_DATE_LIMIT;

  return {
    backgroundColor: "transparent",
    animationDuration: 700,
    animationDurationUpdate: 450,
    animationEasing: "quarticOut" as const,
    tooltip: {
      trigger: "item",
      confine: true,
      backgroundColor: "rgba(255, 252, 245, 0.98)",
      borderColor: "rgba(18, 53, 36, 0.12)",
      borderWidth: 1,
      extraCssText:
        "box-shadow: 0 18px 42px rgba(15, 23, 42, 0.15); border-radius: 16px; padding: 12px 14px;",
      textStyle: {
        color: "#1f2937",
      },
      formatter: (params: unknown) => {
        const point = (params as { value?: HeatmapPoint }).value;

        if (!Array.isArray(point)) {
          return "";
        }

        const [dateIndex, categoryIndex, deltaPercent] = point;
        const compositionItem = chartData.composition[categoryIndex];

        if (!compositionItem) {
          return "";
        }

        const value = compositionItem.values[dateIndex];
        const percentage = compositionItem.percentages[dateIndex];
        const dateLabel = model.dateColumns[dateIndex] ?? "";
        const isBaselineDate = dateIndex === getCompositionBaselineDateIndex(compositionItem);
        const lines = [`<strong>${dateLabel}</strong>`, compositionItem.name];

        if (value != null) {
          lines.push(
            isBaselineDate
              ? `${formatHeads(value)} • базовое значение`
              : `${formatHeads(value)} • ${formatChangeFromStart(deltaPercent)}`,
          );
        }

        if (percentage != null) {
          lines.push(`${percentage.toFixed(1)}% в составе стада`);
        }

        return lines.join("<br/>");
      },
    },
    grid: {
      left: 128,
      right: 18,
      top: 56,
      bottom: 40,
      containLabel: false,
    },
    xAxis: {
      type: "category",
      data: model.dateColumns,
      position: "top",
      splitArea: {
        show: true,
        areaStyle: {
          color: ["rgba(255, 250, 239, 0.72)", "rgba(249, 244, 232, 0.95)"],
        },
      },
      axisLine: {
        lineStyle: {
          color: "#9b927f",
        },
      },
      axisLabel: {
        color: "#57534e",
        fontSize: 12,
        rotate: model.dateColumns.length > 10 ? 32 : 0,
      },
      axisTick: {
        show: false,
      },
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: categoryNames,
      splitArea: {
        show: true,
        areaStyle: {
          color: ["rgba(255, 255, 255, 0.75)", "rgba(248, 242, 228, 0.65)"],
        },
      },
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: "#143223",
        fontSize: 13,
        fontWeight: 600,
        width: 112,
        overflow: "truncate",
      },
    },
    visualMap: {
      show: false,
      min: deltaBounds.min,
      max: deltaBounds.max,
      dimension: 2,
      precision: 1,
      formatter: (value: number) => formatDelta(value),
      inRange: {
        color: ["#bb6a7f", "#f6ecda", "#4f9f83"],
      },
    },
    series: [
      {
        name: "Изменение категории",
        type: "heatmap",
        data: buildHeatmapSeriesData(heatmapData),
        label: {
          show: shouldShowLabels,
          color: "#163023",
          fontSize: isCompactLabels ? 9 : 11,
          fontWeight: 600,
          formatter: (params: unknown) => {
            return formatHeatmapCellLabel({
              point: (params as { value?: HeatmapPoint }).value,
              chartData,
              isCompact: isCompactLabels,
            });
          },
        },
        itemStyle: {
          borderColor: "rgba(255, 255, 255, 0.95)",
          borderWidth: 2,
        },
        emphasis: {
          itemStyle: {
            borderColor: "rgba(18, 53, 36, 0.32)",
            borderWidth: 2.5,
            shadowBlur: 18,
            shadowColor: "rgba(18, 53, 36, 0.18)",
          },
        },
        animationDelay: (index: number) => index * 24,
      },
    ],
  };
}
