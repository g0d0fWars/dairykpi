import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  HerdChart,
  getHerdTrendCursorStyle,
} from "./HerdChart";
import { buildHerdTrendChartOption } from "./build-chart-option";
import { buildHerdDashboardModel } from "../model/build-dashboard-model";
import type { CowApiRecord, HerdDashboardModel } from "../model/types";
import type { FarmName } from "@/shared/domain/dashboard-filters";

const FARM = "Аршиновка" as FarmName;

const records: CowApiRecord[] = [
  {
    id: 1,
    date: "Sat, 11 Apr 2026 00:00:00 GMT",
    farm: FARM,
    total_cows: 1000,
    heifers_0_2: 100,
    heifers_2_6: 200,
    heifers_6_12: 150,
    heifers_12_18: 50,
    pregnant_heifer: 60,
    only_cows: 600,
    milk_cows: 550,
    dry_cows: 50,
  },
  {
    id: 2,
    date: "Sun, 12 Apr 2026 00:00:00 GMT",
    farm: FARM,
    total_cows: 1020,
    heifers_0_2: 110,
    heifers_2_6: 190,
    heifers_6_12: 150,
    heifers_12_18: 55,
    pregnant_heifer: 63,
    only_cows: 602,
    milk_cows: 548,
    dry_cows: 54,
  },
];

function buildModel(): HerdDashboardModel {
  return buildHerdDashboardModel({
    records,
    farm: FARM,
    dateFrom: "2026-04-11",
    dateTo: "2026-04-12",
  });
}

describe("HerdChart", () => {
  it("renders the heatmap without the focus slider control", () => {
    render(<HerdChart isLoading={false} model={buildModel()} />);

    expect(screen.queryByTestId("herd-focus-slider")).not.toBeInTheDocument();
  });

  it("builds a single heatmap series without a focus overlay", () => {
    const option = buildHerdTrendChartOption(buildModel());
    const series = option.series as Array<{
      data: Array<{
        value: [number, number, number];
      }>;
      name?: string;
    }>;

    expect(option.visualMap.show).toBe(false);
    expect(series).toHaveLength(1);
    expect(series[0]?.data).not.toHaveLength(0);
    expect(series.map((item) => item.name)).not.toContain("Focused change overlay");
  });

  it("uses the first populated date as the heatmap baseline when the requested first day is empty", () => {
    const model = buildHerdDashboardModel({
      records,
      farm: FARM,
      dateFrom: "2026-04-10",
      dateTo: "2026-04-12",
    });
    const option = buildHerdTrendChartOption(model);
    const series = option.series as Array<{
      data: Array<{
        value: [number, number, number];
      }>;
      label?: {
        formatter?: (params: { value?: [number, number, number] }) => string;
      };
    }>;

    const baseSeriesData = series[0]?.data ?? [];
    const totalBaselinePoint = baseSeriesData.find(
      (item) => item.value[0] === 1 && item.value[1] === 0,
    );
    const nextTotalPoint = baseSeriesData.find(
      (item) => item.value[0] === 2 && item.value[1] === 0,
    );

    expect(baseSeriesData).not.toHaveLength(0);
    expect(totalBaselinePoint?.value).toEqual([1, 0, 0]);
    expect(nextTotalPoint?.value).toEqual([2, 0, 2]);
    expect(series[0]?.label?.formatter?.({ value: [1, 0, 0] })).toBe(
      new Intl.NumberFormat("ru-RU").format(1000),
    );
  });

  it("returns a pointer cursor only for heatmap cells", () => {
    expect(getHerdTrendCursorStyle({ componentType: "series", seriesType: "heatmap" })).toBe("pointer");
    expect(getHerdTrendCursorStyle({ componentType: "visualMap" })).toBe("default");
  });
});
