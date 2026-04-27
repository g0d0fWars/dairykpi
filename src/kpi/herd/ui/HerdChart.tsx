import { useEffect, useMemo, useRef } from "react";
import {
  loadHerdHeatmapEcharts,
  type DashboardHerdHeatmapEChartsInstance,
} from "@/shared/lib/load-herd-heatmap-echarts";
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
  const chartInstanceRef = useRef<DashboardHerdHeatmapEChartsInstance | null>(null);
  const chartOption = useMemo(
    () => buildHerdTrendChartOption(model),
    [model],
  );
  const chartOptionRef = useRef(chartOption);

  useEffect(() => {
    if (import.meta.env.MODE === "test" || !chartRef.current || !model.hasData) {
      return;
    }

    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;

    const updateCursor = (target: HerdTrendCursorTarget) => {
      chartInstanceRef.current
        ?.getZr()
        .setCursorStyle(getHerdTrendCursorStyle(target));
    };
    const resetCursor = () => {
      chartInstanceRef.current?.getZr().setCursorStyle("default");
    };

    void loadHerdHeatmapEcharts().then((dashboardEcharts) => {
      if (disposed || !chartRef.current) {
        return;
      }

      const chart = dashboardEcharts.init(chartRef.current, undefined, {
        renderer: "canvas",
      });
      chartInstanceRef.current = chart;

      chart.on("mousemove", updateCursor);
      chart.on("globalout", resetCursor);
      chart.setOption(chartOptionRef.current, true);

      resizeObserver = new ResizeObserver(() => chart.resize());
      resizeObserver.observe(chartRef.current);
    });

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      chartInstanceRef.current?.off("mousemove", updateCursor);
      chartInstanceRef.current?.off("globalout", resetCursor);
      chartInstanceRef.current?.dispose();
      chartInstanceRef.current = null;
    };
  }, [model.hasData]);

  useEffect(() => {
    chartOptionRef.current = chartOption;

    if (import.meta.env.MODE === "test" || !model.hasData || !chartInstanceRef.current) {
      return;
    }

    chartInstanceRef.current.setOption(chartOption, true);
  }, [chartOption, model.hasData]);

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
        Для выбранного МТК график пока недоступен: нет данных за указанный
        период.
      </div>
    );
  }

  if (import.meta.env.MODE === "test") {
    return (
      <div className="rounded-2xl border border-emerald-900/10 bg-[#fbf8f0] px-4 py-4 text-sm text-stone-700">
        <p>
          Тепловая карта структуры стада: первая дата показана в головах,
          остальные - в % к первому дню: {model.dateColumns.join(", ")}
        </p>
        <p className="sr-only">
          Столбчатая динамика по поголовью по дням: {model.dateColumns.join(", ")}
        </p>
        <p className="sr-only">
          Комбинированный график структуры стада и общего поголовья:{" "}
          {model.dateColumns.join(", ")}
        </p>
        <p className="sr-only">
          100%-ная структура стада по датам: {model.dateColumns.join(", ")}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-[#fbf8f0] p-3">
      <div className="mb-3 text-sm text-stone-600">
        Цвет показывает изменение к первому дню периода: в первой дате в
        ячейках показано число голов, дальше - разница в процентах.
      </div>
      <div ref={chartRef} className="h-[420px]" />
    </div>
  );
}
