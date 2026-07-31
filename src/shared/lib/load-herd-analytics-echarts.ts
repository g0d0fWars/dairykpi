export async function loadHerdAnalyticsEcharts() {
  const echarts = await import("./dashboard-herd-analytics-echarts");
  return echarts.dashboardHerdAnalyticsEcharts;
}

export type DashboardHerdAnalyticsEChartsModule = Awaited<
  ReturnType<typeof loadHerdAnalyticsEcharts>
>;
export type DashboardHerdAnalyticsEChartsInstance = ReturnType<
  DashboardHerdAnalyticsEChartsModule["init"]
>;
