export async function loadLineDashboardEcharts() {
  const echarts = await import("./dashboard-line-echarts");
  return echarts.dashboardLineEcharts;
}

export type DashboardLineEChartsModule = Awaited<
  ReturnType<typeof loadLineDashboardEcharts>
>;
export type DashboardLineEChartsInstance = ReturnType<
  DashboardLineEChartsModule["init"]
>;
