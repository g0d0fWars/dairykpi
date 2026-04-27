import { describe, expect, it } from "vitest";
import { buildDateRecordMap } from "./time-series";

describe("reporting time-series helpers", () => {
  it("builds a date-keyed map from API records", () => {
    const records = [
      { id: 1, date: "2026-04-20T10:00:00.000Z", value: 12 },
      { id: 2, date: "Tue, 21 Apr 2026 00:00:00 GMT", value: 13 },
    ];

    const map = buildDateRecordMap(records, (record) => record.date);

    expect(map.get("2026-04-20")).toEqual(records[0]);
    expect(map.get("2026-04-21")).toEqual(records[1]);
  });
});
