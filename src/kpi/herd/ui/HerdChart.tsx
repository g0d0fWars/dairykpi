import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  loadHerdHeatmapEcharts,
  type DashboardHerdHeatmapEChartsInstance,
} from "@/shared/lib/load-herd-heatmap-echarts";
import { useEChartsInstance } from "@/shared/lib/use-echarts-instance";
import type { HerdDashboardModel } from "../model/types";
import { buildHerdTrendChartOption } from "./build-chart-option";

type HerdChartProps = {
  model: HerdDashboardModel;
  isLoading: boolean;
};

type HerdTrendCursorTarget = {
  componentType?: string;
  seriesType?: string;
};

export function getHerdTrendCursorStyle(target: HerdTrendCursorTarget) {
  if (target.componentType === "series" && target.seriesType === "heatmap") {
    return "pointer";
  }

  return "default";
}

export function HerdChart({ model, isLoading }: HerdChartProps) {
  const chartRef = useRef<HTMLDivElement | null>(null);
  const chartOption = useMemo(() => buildHerdTrendChartOption(model), [model]);
  const chartOptionRef = useRef(chartOption);
  const isChartEnabled = model.hasData && !isLoading;
  const handleChartReady = useCallback((chart: DashboardHerdHeatmapEChartsInstance) => {
    const updateCursor = (target: HerdTrendCursorTarget) => {
      chart.getZr().setCursorStyle(getHerdTrendCursorStyle(target));
    };
    const resetCursor = () => {
      chart.getZr().setCursorStyle("default");
    };

    chart.on("mousemove", updateCursor);
    chart.on("globalout", resetCursor);
    chart.setOption(chartOptionRef.current, true);
    return () => {
      chart.off("mousemove", updateCursor);
      chart.off("globalout", resetCursor);
    };
  }, []);
  const chartInstance = useEChartsInstance({
    containerRef: chartRef,
    isEnabled: isChartEnabled,
    load: loadHerdHeatmapEcharts,
    onReady: handleChartReady,
  });

  useEffect(() => {
    chartOptionRef.current = chartOption;

    if (!isChartEnabled || !chartInstance || chartInstance.isDisposed()) {
      return;
    }

    chartInstance.setOption(chartOption, true);
  }, [chartInstance, chartOption, isChartEnabled]);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-8 text-sm text-stone-500">
        Загружаем график...
      </div>
    );
  }

  if (!model.hasData) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 py-6 text-sm text-stone-500">
        Для выбранного МТК график пока недоступен: нет данных за указанный период.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-[#fbf8f0] p-3">
      <div className="mb-3 text-sm text-stone-600">
        Цвет показывает изменение к первому дню периода: в первой дате в ячейках показано число
        голов, дальше - разница в процентах.
      </div>
      <div ref={chartRef} className="h-[420px]" />
    </div>
  );
}
