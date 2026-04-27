import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultFilters } from "./constants";

describe("createDefaultFilters", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-04-24T12:00:00+03:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("defaults to Arshinovka for the last seven days ending today", () => {
    expect(createDefaultFilters()).toEqual({
      farm: "Аршиновка",
      dateFrom: "2026-04-18",
      dateTo: "2026-04-24",
    });
  });
});
