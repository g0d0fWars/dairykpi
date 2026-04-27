import { useEffect, useMemo, useRef } from "react";
import {
  loadLineDashboardEcharts,
  type DashboardLineEChartsInstance,
} from "@/shared/lib/load-line-dashboard-echarts";
import {
  buildTrendLineChartOption,
  type TrendLineChartSeries,
} from "./build-trend-line-option";

export type TrendLineChartProps = {
  dateColumns: readonly string[];
  series: readonly TrendLineChartSeries[];
  colors: readonly string[];
  isLoading: boolean;
  hasData: boolean;
  loadingCopy: string;
  emptyCopy: string;
  testCopy: string;
};

export function TrendLineChart({
  dateColumns,
  series,
  colors,
  isLoading,
  hasData,
  loadingCopy,
  emptyCopy,
  testCopy,
}: TrendLineChartProps) {
  const chartRef = useRef<HTMLDivElement | null>(null);
  const chartInstanceRef = useRef<DashboardLineEChartsInstance | null>(null);
  const chartOption = useMemo(
    () => buildTrendLineChartOption({ dateColumns, series, colors }),
    [colors, dateColumns, series],
  );
  const chartOptionRef = useRef(chartOption);

  useEffect(() => {
    if (import.meta.env.MODE === "test" || !chartRef.current || !hasData) {
      return;
    }

    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;

    void loadLineDashboardEcharts().then((dashboardEcharts) => {
      if (disposed || !chartRef.current) {
        return;
      }

      const chart = dashboardEcharts.init(chartRef.current, undefined, {
        renderer: "canvas",
      });
      chartInstanceRef.current = chart;
      chart.setOption(chartOptionRef.current, true);

      resizeObserver = new ResizeObserver(() => chart.resize());
      resizeObserver.observe(chartRef.current);
    });

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      chartInstanceRef.current?.dispose();
      chartInstanceRef.current = null;
    };
  }, [hasData]);

  useEffect(() => {
    chartOptionRef.current = chartOption;

    if (import.meta.env.MODE === "test" || !hasData || !chartInstanceRef.current) {
      return;
    }

    chartInstanceRef.current.setOption(chartOption, true);
  }, [chartOption, hasData]);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-8 text-sm text-stone-500">
        {loadingCopy}
      </div>
    );
  }

  if (!hasData) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 py-6 text-sm text-stone-500">
        {emptyCopy}
      </div>
    );
  }

  if (import.meta.env.MODE === "test") {
    return (
      <div className="rounded-2xl border border-emerald-900/10 bg-[#fbf8f0] px-4 py-4 text-sm text-stone-700">
        {testCopy}: {dateColumns.join(", ")}
      </div>
    );
  }

  return (
    <div
      ref={chartRef}
      className="h-[360px] rounded-2xl border border-stone-200 bg-[#fbf8f0]"
    />
  );
}
