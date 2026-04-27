import { describe, expect, it } from "vitest";
import { buildTrendLineChartOption } from "./build-trend-line-option";

describe("buildTrendLineChartOption", () => {
  it("builds a common line chart option with stable colors", () => {
    const option = buildTrendLineChartOption({
      dateColumns: ["2026-04-20", "2026-04-21"],
      series: [
        { id: "a", name: "Metric A", data: [1, 2] },
        { id: "b", name: "Metric B", data: [3, null] },
      ],
      colors: ["#111111", "#222222"],
    });

    expect(option.xAxis).toMatchObject({
      type: "category",
      data: ["2026-04-20", "2026-04-21"],
    });
    expect(option.series).toMatchObject([
      { name: "Metric A", type: "line", color: "#111111", data: [1, 2] },
      { name: "Metric B", type: "line", color: "#222222", data: [3, null] },
    ]);
  });
});
