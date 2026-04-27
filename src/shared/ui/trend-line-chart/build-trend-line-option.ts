export type TrendLineChartSeries = {
  id: string;
  name: string;
  data: Array<number | null>;
};

export type BuildTrendLineChartOptionInput = {
  dateColumns: readonly string[];
  series: readonly TrendLineChartSeries[];
  colors: readonly string[];
};

export function buildTrendLineChartOption({
  dateColumns,
  series,
  colors,
}: BuildTrendLineChartOptionInput) {
  return {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis",
    },
    legend: {
      type: "scroll",
      bottom: 0,
    },
    grid: {
      left: 12,
      right: 12,
      top: 44,
      bottom: 72,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: [...dateColumns],
      axisLine: {
        lineStyle: {
          color: "#8d8d7c",
        },
      },
    },
    yAxis: {
      type: "value",
      splitLine: {
        lineStyle: {
          color: "#e3e0d6",
        },
      },
    },
    series: series.map((item, index) => ({
      name: item.name,
      type: "line",
      smooth: true,
      showSymbol: false,
      data: item.data,
      lineStyle: {
        width: 2,
      },
      color: colors[index % colors.length] ?? "#204228",
    })),
  };
}
