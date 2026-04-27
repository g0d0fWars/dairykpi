import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchCowRecords } from "./fetch-records";
import type { CowApiRecord } from "../model/types";

describe("fetchCowRecords", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requests herd records with dashboard filters", async () => {
    const records: CowApiRecord[] = [
      {
        id: 1,
        date: "2026-04-11",
        farm: "Аршиновка",
        total_cows: 100,
        heifers_0_2: 10,
        heifers_2_6: 11,
        heifers_6_12: 12,
        heifers_12_18: 13,
        pregnant_heifer: 14,
        only_cows: 60,
        milk_cows: 50,
        dry_cows: 10,
      },
    ];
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
      fetchCowRecords({
        farm: "Аршиновка",
        dateFrom: "2026-03-15",
        dateTo: "2026-03-23",
      }),
    ).resolves.toEqual(records);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/dairy_kpi/cows/?date_from=2026-03-15&date_to=2026-03-23&farm=%D0%90%D1%80%D1%88%D0%B8%D0%BD%D0%BE%D0%B2%D0%BA%D0%B0",
    );
  });
});
