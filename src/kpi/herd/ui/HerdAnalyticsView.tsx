import { ArrowLeft, BarChart3, ChartPie } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import {
  loadHerdAnalyticsEcharts,
  type DashboardHerdAnalyticsEChartsInstance,
} from "@/shared/lib/load-herd-analytics-echarts";
import { useEChartsInstance } from "@/shared/lib/use-echarts-instance";
import { buildHerdAnalyticsModel } from "../model/build-analytics-model";
import type { HerdDashboardModel } from "../model/types";
import { buildHerdAnalyticsChartOptions } from "./build-analytics-chart-options";

type HerdAnalyticsViewProps = {
  model: HerdDashboardModel;
  isLoading: boolean;
  error?: string | null;
  onBack: () => void;
};

type LegendSelectionEvent = {
  selected?: Record<string, boolean>;
};

const headsFormatter = new Intl.NumberFormat("ru-RU");

function getPeriodLabel(dateColumns: string[]) {
  const firstDate = dateColumns[0];
  const lastDate = dateColumns[dateColumns.length - 1];

  if (!firstDate || !lastDate) {
    return "";
  }

  return firstDate === lastDate ? firstDate : `${firstDate} - ${lastDate}`;
}

function ChartPanel({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-950/5">
      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
        <span className="grid size-8 place-items-center rounded-lg bg-sky-50 text-sky-700">
          {icon}
        </span>
        {title}
      </div>
      {children}
    </section>
  );
}

export function HerdAnalyticsView({ model, isLoading, error, onBack }: HerdAnalyticsViewProps) {
  const compositionChartRef = useRef<HTMLDivElement | null>(null);
  const trendChartRef = useRef<HTMLDivElement | null>(null);
  const analytics = useMemo(() => buildHerdAnalyticsModel(model), [model]);
  const chartOptions = useMemo(() => buildHerdAnalyticsChartOptions(analytics), [analytics]);
  const analyticsRef = useRef(analytics);
  const chartOptionsRef = useRef(chartOptions);
  const periodLabel = getPeriodLabel(analytics.dateColumns);
  const isChartEnabled = analytics.hasData && !isLoading;

  useEffect(() => {
    analyticsRef.current = analytics;
  }, [analytics]);

  const handleCompositionChartReady = useCallback(
    (compositionChart: DashboardHerdAnalyticsEChartsInstance) => {
      compositionChart.setOption(chartOptionsRef.current.compositionOption, true);
      return undefined;
    },
    [],
  );
  const handleTrendChartReady = useCallback((trendChart: DashboardHerdAnalyticsEChartsInstance) => {
    const updateTrendSelection = (event: unknown) => {
      const legendEvent = event as LegendSelectionEvent;
      const nextOptions = buildHerdAnalyticsChartOptions(analyticsRef.current, {
        trendSelectedNames: legendEvent.selected,
      });

      chartOptionsRef.current = {
        ...chartOptionsRef.current,
        trendOption: nextOptions.trendOption,
      };
      trendChart.setOption(nextOptions.trendOption, true);
    };

    trendChart.on("legendselectchanged", updateTrendSelection);
    trendChart.setOption(chartOptionsRef.current.trendOption, true);

    return () => {
      trendChart.off("legendselectchanged", updateTrendSelection);
    };
  }, []);
  const compositionChartInstance = useEChartsInstance({
    containerRef: compositionChartRef,
    isEnabled: isChartEnabled,
    load: loadHerdAnalyticsEcharts,
    onReady: handleCompositionChartReady,
  });
  const trendChartInstance = useEChartsInstance({
    containerRef: trendChartRef,
    isEnabled: isChartEnabled,
    load: loadHerdAnalyticsEcharts,
    onReady: handleTrendChartReady,
  });

  useEffect(() => {
    chartOptionsRef.current = chartOptions;

    if (!isChartEnabled) {
      return;
    }

    if (compositionChartInstance && !compositionChartInstance.isDisposed()) {
      compositionChartInstance.setOption(chartOptions.compositionOption, true);
    }

    if (trendChartInstance && !trendChartInstance.isDisposed()) {
      trendChartInstance.setOption(chartOptions.trendOption, true);
    }
  }, [chartOptions, compositionChartInstance, isChartEnabled, trendChartInstance]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm shadow-slate-950/5 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <h2 className="font-['Trebuchet_MS'] text-2xl font-bold text-slate-950">
            Аналитика поголовья
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-500">
            {model.farm}
            {periodLabel ? ` · ${periodLabel}` : ""}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={onBack}
          className="h-10 shrink-0 rounded-lg border-slate-200 px-3 text-sm font-bold text-slate-700"
        >
          <ArrowLeft className="size-4" />
          Назад к таблицам
        </Button>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
        </div>
      ) : !analytics.hasData ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm font-medium text-slate-500">
          За выбранный период нет данных для построения аналитики.
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
          <ChartPanel title="Структура по группам" icon={<ChartPie className="size-4" />}>
            <div className="mb-3 flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="text-sm font-bold text-slate-900">
                {analytics.compositionDate
                  ? `Структура поголовья на ${analytics.compositionDate}`
                  : "Структура поголовья"}
              </p>
              {analytics.totalCows == null ? null : (
                <p className="text-xs font-bold text-sky-700">
                  {headsFormatter.format(analytics.totalCows)} КРС всего
                </p>
              )}
            </div>
            <div ref={compositionChartRef} className="h-[24rem] min-h-[24rem] min-w-0" />
          </ChartPanel>

          <ChartPanel title="Динамика за выбранный период" icon={<BarChart3 className="size-4" />}>
            <div ref={trendChartRef} className="h-[28rem] min-h-[28rem] min-w-0" />
          </ChartPanel>
        </div>
      )}
    </div>
  );
}
