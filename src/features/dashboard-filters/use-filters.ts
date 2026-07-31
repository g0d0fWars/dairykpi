import { format, isValid, parseISO } from "date-fns";
import { startTransition, useEffect, useState } from "react";
import { createDefaultFilters, FARM_OPTIONS, getLatestAvailableDateValue } from "./constants";
import type { DashboardFilters } from "./types";

function isFarmName(value: string): value is DashboardFilters["farm"] {
  return FARM_OPTIONS.includes(value as DashboardFilters["farm"]);
}

function isDateValue(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsedDate = parseISO(value);
  return isValid(parsedDate) && format(parsedDate, "yyyy-MM-dd") === value;
}

function normalizeFilters(filters: DashboardFilters): DashboardFilters {
  const latestAvailableDate = getLatestAvailableDateValue();
  const normalizedFilters = {
    ...filters,
    dateFrom: filters.dateFrom > latestAvailableDate ? latestAvailableDate : filters.dateFrom,
    dateTo: filters.dateTo > latestAvailableDate ? latestAvailableDate : filters.dateTo,
  };

  if (normalizedFilters.dateTo < normalizedFilters.dateFrom) {
    return {
      ...normalizedFilters,
      dateTo: normalizedFilters.dateFrom,
    };
  }

  return normalizedFilters;
}

function readFiltersFromUrl(): DashboardFilters {
  const defaultFilters = createDefaultFilters();

  if (typeof window === "undefined") {
    return defaultFilters;
  }

  const searchParams = new URLSearchParams(window.location.search);
  const farm = searchParams.get("farm");
  const dateFrom = searchParams.get("dateFrom");
  const dateTo = searchParams.get("dateTo");

  return normalizeFilters({
    farm: farm && isFarmName(farm) ? farm : defaultFilters.farm,
    dateFrom: dateFrom && isDateValue(dateFrom) ? dateFrom : defaultFilters.dateFrom,
    dateTo: dateTo && isDateValue(dateTo) ? dateTo : defaultFilters.dateTo,
  });
}

function writeFiltersToUrl(filters: DashboardFilters) {
  if (typeof window === "undefined") {
    return;
  }

  const url = new URL(window.location.href);
  url.searchParams.set("farm", filters.farm);
  url.searchParams.set("dateFrom", filters.dateFrom);
  url.searchParams.set("dateTo", filters.dateTo);

  const nextUrl = `${url.pathname}?${url.searchParams.toString()}${url.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (nextUrl !== currentUrl) {
    window.history.replaceState(window.history.state, "", nextUrl);
  }
}

export function useDashboardFilters() {
  const [filters, setFilters] = useState<DashboardFilters>(() => readFiltersFromUrl());

  useEffect(() => {
    writeFiltersToUrl(filters);
  }, [filters]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    function handlePopState() {
      startTransition(() => {
        setFilters(readFiltersFromUrl());
      });
    }

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  function updateFilter<K extends keyof DashboardFilters>(key: K, value: DashboardFilters[K]) {
    startTransition(() => {
      setFilters((currentFilters) =>
        normalizeFilters({
          ...currentFilters,
          [key]: value,
        }),
      );
    });
  }

  return { filters, updateFilter };
}
