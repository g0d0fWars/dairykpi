export async function loadHerdHeatmapEcharts() {
  const echarts = await import("./dashboard-herd-heatmap-echarts");
  return echarts.dashboardHerdHeatmapEcharts;
}

export type DashboardHerdHeatmapEChartsModule = Awaited<
  ReturnType<typeof loadHerdHeatmapEcharts>
>;
export type DashboardHerdHeatmapEChartsInstance = ReturnType<
  DashboardHerdHeatmapEChartsModule["init"]
>;
