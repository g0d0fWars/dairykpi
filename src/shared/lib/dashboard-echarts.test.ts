import { describe, expect, it } from "vitest";
import { loadHerdHeatmapEcharts } from "./load-herd-heatmap-echarts";
import { loadLineDashboardEcharts } from "./load-line-dashboard-echarts";

describe("dashboard echarts loaders", () => {
  it("loads the line-chart runtime", async () => {
    const echarts = await loadLineDashboardEcharts();

    expect(typeof echarts.init).toBe("function");
    expect(typeof echarts.use).toBe("function");
  });

  it("loads the herd heatmap runtime", async () => {
    const echarts = await loadHerdHeatmapEcharts();

    expect(typeof echarts.init).toBe("function");
    expect(typeof echarts.use).toBe("function");
  });
});
