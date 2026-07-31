import { useEffect, useState } from "react";
import type { RefObject } from "react";

type EChartsInstanceBase = {
  resize(): void;
  dispose(): void;
  isDisposed(): boolean;
};

type EChartsModule<TInstance extends EChartsInstanceBase> = {
  init(
    dom: HTMLElement,
    theme?: string | object,
    opts?: {
      renderer?: "canvas" | "svg";
    },
  ): TInstance;
};

type UseEChartsInstanceOptions<TInstance extends EChartsInstanceBase> = {
  containerRef: RefObject<HTMLDivElement | null>;
  isEnabled: boolean;
  load: () => Promise<EChartsModule<TInstance>>;
  onReady?: (chart: TInstance) => undefined | (() => void);
};

export function useEChartsInstance<TInstance extends EChartsInstanceBase>({
  containerRef,
  isEnabled,
  load,
  onReady,
}: UseEChartsInstanceOptions<TInstance>) {
  const [chartInstance, setChartInstance] = useState<TInstance | null>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!isEnabled || !container) {
      return;
    }

    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;
    let cleanupChart: undefined | (() => void);
    let chartInstanceForCleanup: TInstance | null = null;

    void load().then((echarts) => {
      if (disposed) {
        return;
      }

      const chart = echarts.init(container, undefined, {
        renderer: "canvas",
      });
      chartInstanceForCleanup = chart;
      setChartInstance(chart);
      cleanupChart = onReady?.(chart);

      resizeObserver = new ResizeObserver(() => {
        if (!chart.isDisposed()) {
          chart.resize();
        }
      });
      resizeObserver.observe(container);
    });

    return () => {
      disposed = true;
      cleanupChart?.();
      resizeObserver?.disconnect();
      if (chartInstanceForCleanup && !chartInstanceForCleanup.isDisposed()) {
        chartInstanceForCleanup.dispose();
      }
      setChartInstance(null);
    };
  }, [containerRef, isEnabled, load, onReady]);

  return chartInstance;
}
