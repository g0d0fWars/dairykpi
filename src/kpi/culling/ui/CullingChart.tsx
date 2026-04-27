import { useMemo } from "react";
import { TrendLineChart } from "@/shared/ui/trend-line-chart";
import { buildCullingTrendSeries } from "../model/build-dashboard-model";
import type { CullingDashboardModel } from "../model/types";

type CullingChartProps = {
  model: CullingDashboardModel;
  isLoading: boolean;
};

const CHART_COLORS = [
  "#204228",
  "#6f8b44",
  "#c59a3d",
  "#4c6a8b",
  "#a65f2b",
  "#738c59",
  "#7a5d3b",
  "#326e6b",
  "#9a7d2b",
  "#9c4f4f",
  "#52754a",
  "#8c6b39",
];

export function CullingChart({ model, isLoading }: CullingChartProps) {
  const series = useMemo(() => buildCullingTrendSeries(model), [model]);

  return (
    <TrendLineChart
      dateColumns={model.dateColumns}
      series={series}
      colors={CHART_COLORS}
      isLoading={isLoading}
      hasData={model.hasData}
      loadingCopy="Загружаем график..."
      emptyCopy="Для выбранного МТК график пока недоступен: нет данных за указанный период."
      testCopy="График Падежа / Реализации КРС за период"
    />
  );
}
