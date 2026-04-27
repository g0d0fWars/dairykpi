import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchCullingRecords } from "./fetch-records";
import type { CullingApiRecord } from "../model/types";

describe("fetchCullingRecords", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requests culling records with dashboard filters", async () => {
    const records: CullingApiRecord[] = [];
    const response = {
      value: records,
      Count: records.length,
    };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => response,
    });

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      fetchCullingRecords({
        farm: "Аршиновка",
        dateFrom: "2026-03-15",
        dateTo: "2026-03-23",
      }),
    ).resolves.toEqual(records);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/dairy_kpi/culling/?date_from=2026-03-15&date_to=2026-03-23&farm=%D0%90%D1%80%D1%88%D0%B8%D0%BD%D0%BE%D0%B2%D0%BA%D0%B0",
    );
  });
});
