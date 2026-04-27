import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchMilkYieldRecords } from "./fetch-records";

describe("fetchMilkYieldRecords", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requests milk yield source endpoints with dashboard filters", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ value: [], Count: 0 }),
    });

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      fetchMilkYieldRecords({
        farm: "Аршиновка",
        dateFrom: "2026-03-15",
        dateTo: "2026-03-23",
      }),
    ).resolves.toEqual({
      milkingRecords: [],
      additionalMilkingRecords: [],
      cowRecords: [],
    });
    expect(fetchMock.mock.calls.map(([input]) => input)).toEqual([
      "/api/v1/dairy_kpi/milking/?date_from=2026-03-15&date_to=2026-03-23&farm=%D0%90%D1%80%D1%88%D0%B8%D0%BD%D0%BE%D0%B2%D0%BA%D0%B0",
      "/api/v1/dairy_kpi/additional_milking/?date_from=2026-03-15&date_to=2026-03-23&farm=%D0%90%D1%80%D1%88%D0%B8%D0%BD%D0%BE%D0%B2%D0%BA%D0%B0",
      "/api/v1/dairy_kpi/cows/?date_from=2026-03-15&date_to=2026-03-23&farm=%D0%90%D1%80%D1%88%D0%B8%D0%BD%D0%BE%D0%B2%D0%BA%D0%B0",
    ]);
  });
});
