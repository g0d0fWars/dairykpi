import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchMilkSalesRecords } from "./fetch-records";
import type { MilkSalesApiResponse } from "../model/types";

describe("fetchMilkSalesRecords", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requests sales records with mandatory date and farm filters", async () => {
    const response: MilkSalesApiResponse = {
      value: [
        {
          avg_bact_obs: 4.8,
          avg_fat: 4.1,
          avg_prot: 3.42,
          avg_somatic: 190,
          date_only: "Sun, 15 Mar 2026 00:00:00 GMT",
          farm_name: "Аршиновка",
          sort_group: "Молоко 1 сорта",
          total_weight: 8361,
        },
      ],
      Count: 1,
    };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => response,
    });

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      fetchMilkSalesRecords({
        farm: "Аршиновка",
        dateFrom: "2026-03-15",
        dateTo: "2026-03-23",
      }),
    ).resolves.toEqual(response.value);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/dairy_kpi/sales?date_from=2026-03-15&date_to=2026-03-23&farm=%D0%90%D1%80%D1%88%D0%B8%D0%BD%D0%BE%D0%B2%D0%BA%D0%B0",
    );
  });
});
