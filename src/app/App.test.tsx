import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultFilters } from "@/features/dashboard-filters/constants";
import { downloadReportTablesWorkbook } from "@/shared/reporting/excel-export";
import App from "./App";

vi.mock("@/shared/reporting/excel-export", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/shared/reporting/excel-export")>();

  return {
    ...actual,
    downloadReportTablesWorkbook: vi.fn(),
  };
});

const HEADER_HEIGHT = 184;
const DEFAULT_FILTERS = createDefaultFilters();

function expectedApiPath(path: string) {
  const params = new URLSearchParams({
    date_from: DEFAULT_FILTERS.dateFrom,
    date_to: DEFAULT_FILTERS.dateTo,
    farm: DEFAULT_FILTERS.farm,
  });

  return `${path}?${params.toString()}`;
}

const EXPECTED_API_PATHS = [
  expectedApiPath("/api/v1/dairy_kpi/cows/"),
  expectedApiPath("/api/v1/dairy_kpi/cows/"),
  expectedApiPath("/api/v1/dairy_kpi/milking/"),
  expectedApiPath("/api/v1/dairy_kpi/additional_milking/"),
  expectedApiPath("/api/v1/dairy_kpi/sales"),
  expectedApiPath("/api/v1/dairy_kpi/health/"),
  expectedApiPath("/api/v1/dairy_kpi/culling/"),
  expectedApiPath("/api/v1/dairy_kpi/reproduction/"),
] as const;

const records = [
  {
    id: 15,
    date: "Sat, 11 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    total_cows: 9162,
    heifers_0_2: 696,
    heifers_2_6: 1416,
    heifers_6_12: 182,
    heifers_12_18: 2,
    pregnant_heifer: 196,
    only_cows: 6609,
    milk_cows: 5957,
    dry_cows: 653,
  },
  {
    id: 16,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    total_cows: 9200,
    heifers_0_2: 700,
    heifers_2_6: 1420,
    heifers_6_12: 200,
    heifers_12_18: 5,
    pregnant_heifer: 210,
    only_cows: 20,
    milk_cows: 17,
    dry_cows: 3,
  },
  {
    id: 17,
    date: "Tue, 14 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    total_cows: 9210,
    heifers_0_2: 705,
    heifers_2_6: 1425,
    heifers_6_12: 205,
    heifers_12_18: 5,
    pregnant_heifer: 205,
    only_cows: 15,
    milk_cows: 17,
    dry_cows: 4,
  },
] as const;

const milkingRecords = [
  {
    id: 1,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 1,
    cows: 10,
    first_milking: 100,
    second_milking: 110,
    third_milking: 120,
    milk_per_cow: 33,
  },
  {
    id: 2,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 2,
    cows: 5,
    first_milking: 50,
    second_milking: 60,
    third_milking: 70,
    milk_per_cow: 36,
  },
  {
    id: 3,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 3,
    cows: 2,
    first_milking: 20,
    second_milking: 30,
    third_milking: 40,
    milk_per_cow: 45,
  },
  {
    id: 4,
    date: "Tue, 14 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 1,
    cows: 10,
    first_milking: 90,
    second_milking: 100,
    third_milking: 110,
    milk_per_cow: 30,
  },
  {
    id: 5,
    date: "Tue, 14 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 2,
    cows: 5,
    first_milking: 40,
    second_milking: 50,
    third_milking: 60,
    milk_per_cow: 30,
  },
  {
    id: 6,
    date: "Tue, 14 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dmb: 3,
    cows: 2,
    first_milking: null,
    second_milking: 25,
    third_milking: 35,
    milk_per_cow: 30,
  },
] as const;

const additionalMilkingRecords = [
  {
    id: 1,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    feed_calves: 1480,
    lact_days: 175,
  },
  {
    id: 2,
    date: "Tue, 14 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    feed_calves: 1496,
    lact_days: 176,
  },
] as const;

const salesRecords = [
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
  {
    avg_bact_obs: 5,
    avg_fat: 3.49,
    avg_prot: 3.26,
    avg_somatic: 178,
    date_only: "Sun, 15 Mar 2026 00:00:00 GMT",
    farm_name: "Аршиновка",
    sort_group: "Молоко высшего сорта",
    total_weight: 146778,
  },
  {
    avg_bact_obs: 5,
    avg_fat: 4.1,
    avg_prot: 3.4,
    avg_somatic: 191,
    date_only: "Mon, 16 Mar 2026 00:00:00 GMT",
    farm_name: "Аршиновка",
    sort_group: "Молоко 1 сорта",
    total_weight: 3253,
  },
  {
    avg_bact_obs: 5,
    avg_fat: 3.46,
    avg_prot: 3.21,
    avg_somatic: 180,
    date_only: "Mon, 16 Mar 2026 00:00:00 GMT",
    farm_name: "Аршиновка",
    sort_group: "Молоко высшего сорта",
    total_weight: 292020,
  },
] as const;

const healthRecords = [
  {
    id: 42,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    cows_in_hospital: 121,
    lame_cows: 2,
    mast_cows: 103,
    mast_therapy: 76,
    mast_withdrawal: 27,
    mast_new_cases: 16,
    another: 44,
    hospital_remove: 10,
    good_cows_withdrawal: 26,
  },
  {
    id: 43,
    date: "Tue, 14 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    cows_in_hospital: 143,
    lame_cows: 3,
    mast_cows: 96,
    mast_therapy: 62,
    mast_withdrawal: 34,
    mast_new_cases: 10,
    another: 69,
    hospital_remove: 17,
    good_cows_withdrawal: 34,
  },
] as const;

const cullingRecords = [
  {
    id: 134,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dead_cows: 2,
    dead_fresh_cows: 1,
    dead_no_bred: 0,
    dead_pregnant_heifer: 1,
    dead_heifers: 3,
    dead_bulls: 4,
    culled_cows: 11,
    culled_fresh_cows: 3,
    culled_no_bred: 1,
    culled_pregnant_heifer: 2,
    culled_heifers: 6,
    culled_bulls: 29,
  },
  {
    id: 133,
    date: "Tue, 14 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    dead_cows: 0,
    dead_fresh_cows: 0,
    dead_no_bred: 0,
    dead_pregnant_heifer: 0,
    dead_heifers: 0,
    dead_bulls: 0,
    culled_cows: 0,
    culled_fresh_cows: 0,
    culled_no_bred: 0,
    culled_pregnant_heifer: 0,
    culled_heifers: 0,
    culled_bulls: 0,
  },
] as const;

const reproductionRecords = [
  {
    id: 1,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Наровчат",
    abort: 0,
    bulls_from_cows: 4,
    bulls_from_heifers: 1,
    conception_cows: 0,
    conception_heifers: 14,
    cows_from_cows: 2,
    cows_from_heifers: 13,
    dead_cows: 0,
    dead_heifers: 2,
    preg_rate_cows: 33,
    preg_rate_heifers: 48,
    reproduction_cows: 6,
    reproduction_heifers: 16,
  },
  {
    id: 2,
    date: "Tue, 14 Apr 2026 00:00:00 GMT",
    farm: "Наровчат",
    abort: 1,
    bulls_from_cows: 0,
    bulls_from_heifers: 0,
    conception_cows: 0,
    conception_heifers: 15,
    cows_from_cows: 0,
    cows_from_heifers: 0,
    dead_cows: 0,
    dead_heifers: 0,
    preg_rate_cows: 31,
    preg_rate_heifers: 49,
    reproduction_cows: 0,
    reproduction_heifers: 0,
  },
  {
    id: 3,
    date: "Mon, 13 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    abort: 0,
    bulls_from_cows: 0,
    bulls_from_heifers: 0,
    conception_cows: 12,
    conception_heifers: 3,
    cows_from_cows: 0,
    cows_from_heifers: 0,
    dead_cows: 0,
    dead_heifers: 0,
    preg_rate_cows: 32,
    preg_rate_heifers: 100,
    reproduction_cows: 0,
    reproduction_heifers: 0,
  },
  {
    id: 4,
    date: "Tue, 14 Apr 2026 00:00:00 GMT",
    farm: "Аршиновка",
    abort: 1,
    bulls_from_cows: 0,
    bulls_from_heifers: 0,
    conception_cows: 11,
    conception_heifers: 2,
    cows_from_cows: 0,
    cows_from_heifers: 0,
    dead_cows: 0,
    dead_heifers: 0,
    preg_rate_cows: 31,
    preg_rate_heifers: 100,
    reproduction_cows: 0,
    reproduction_heifers: 0,
  },
] as const;

class ResizeObserverMock {
  private readonly callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }

  observe(target: Element) {
    this.callback(
      [
        {
          target,
          contentRect: {
            width: 0,
            height: HEADER_HEIGHT,
            x: 0,
            y: 0,
            top: 0,
            right: 0,
            bottom: HEADER_HEIGHT,
            left: 0,
            toJSON: () => ({}),
          },
        } as ResizeObserverEntry,
      ],
      this as unknown as ResizeObserver,
    );
  }

  unobserve() {}

  disconnect() {}
}

function renderApp() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  );
}

async function openPeriodPicker(user: ReturnType<typeof userEvent.setup>) {
  if (!screen.queryByRole("dialog", { name: "Выбор периода" })) {
    await user.click(screen.getByRole("button", { name: /Период/ }));
  }
}

async function selectFarm(
  user: ReturnType<typeof userEvent.setup>,
  farm: string,
) {
  await user.click(screen.getByRole("button", { name: /Ферма/ }));
  await user.click(screen.getByRole("menuitemradio", { name: farm }));
}

async function setDateRange(
  user: ReturnType<typeof userEvent.setup>,
  dateFrom: string,
  dateTo: string,
) {
  await openPeriodPicker(user);
  fireEvent.change(document.getElementById("date-from") as HTMLInputElement, {
    target: { value: dateFrom },
  });
  fireEvent.change(document.getElementById("date-to") as HTMLInputElement, {
    target: { value: dateTo },
  });
  await user.click(screen.getByRole("button", { name: "Применить" }));
}

describe("App", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    window.history.replaceState({}, "", "/");
    vi.mocked(downloadReportTablesWorkbook).mockClear();

    fetchMock = vi.fn().mockImplementation(async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;

      if (url.includes("/api/v1/dairy_kpi/health/")) {
        return {
          ok: true,
          json: async () => healthRecords,
        };
      }

      if (url.includes("/api/v1/dairy_kpi/culling/")) {
        return {
          ok: true,
          json: async () => cullingRecords,
        };
      }

      if (url.includes("/api/v1/dairy_kpi/reproduction/")) {
        return {
          ok: true,
          json: async () => reproductionRecords,
        };
      }

      if (url.includes("/api/v1/dairy_kpi/milking/")) {
        return {
          ok: true,
          json: async () => milkingRecords,
        };
      }

      if (url.includes("/api/v1/dairy_kpi/additional_milking/")) {
        return {
          ok: true,
          json: async () => additionalMilkingRecords,
        };
      }

      if (url.includes("/api/v1/dairy_kpi/sales")) {
        return {
          ok: true,
          json: async () => ({
            value: salesRecords,
            Count: salesRecords.length,
          }),
        };
      }

      if (url.includes("/api/v1/dairy_kpi/cows/")) {
        return {
          ok: true,
          json: async () => records,
        };
      }

      return {
        ok: false,
        status: 404,
        json: async () => ({}),
      };
    });

    vi.stubGlobal(
      "fetch",
      fetchMock,
    );
    vi.stubGlobal("ResizeObserver", ResizeObserverMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("hydrates filter controls from query params on first render", async () => {
    window.history.replaceState(
      {},
      "",
      "/?farm=%D0%9D%D0%B0%D1%80%D0%BE%D0%B2%D1%87%D0%B0%D1%82&dateFrom=2026-04-13&dateTo=2026-04-14",
    );

    renderApp();
    const user = userEvent.setup();

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Ферма/ })).toHaveTextContent(
        "Наровчат",
      );
    });

    await openPeriodPicker(user);

    await waitFor(() => {
      expect(document.getElementById("date-from")).toHaveValue("2026-04-13");
      expect(document.getElementById("date-to")).toHaveValue("2026-04-14");
    });
  });

  it("writes selected filters into query params", async () => {
    renderApp();
    const user = userEvent.setup();

    await selectFarm(user, "Наровчат");
    await setDateRange(user, "2026-04-13", "2026-04-14");

    await waitFor(() => {
      const searchParams = new URLSearchParams(window.location.search);

      expect(searchParams.get("farm")).toBe("Наровчат");
      expect(searchParams.get("dateFrom")).toBe("2026-04-13");
      expect(searchParams.get("dateTo")).toBe("2026-04-14");
    });
  });

  it("clamps future dates from query params to today", async () => {
    window.history.replaceState(
      {},
      "",
      "/?farm=%D0%9D%D0%B0%D1%80%D0%BE%D0%B2%D1%87%D0%B0%D1%82&dateFrom=2099-04-13&dateTo=2099-04-14",
    );

    renderApp();
    const user = userEvent.setup();

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Moscow",
    }).format(new Date());

    await openPeriodPicker(user);

    await waitFor(() => {
      expect(document.getElementById("date-from")).toHaveValue(today);
      expect(document.getElementById("date-to")).toHaveValue(today);
    });
  });

  it("renders the header controls and report sections in the required order", async () => {
    renderApp();
    const user = userEvent.setup();

    expect(screen.getByRole("heading", { name: "Аналитика МТК" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Таблицы/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Аналитика/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Ферма/ })).toHaveTextContent(
      "Аршиновка",
    );
    expect(screen.getByRole("button", { name: /Период/ })).toBeInTheDocument();

    await openPeriodPicker(user);

    expect(screen.getByLabelText("Дата с")).toBeInTheDocument();
    expect(screen.getByLabelText("Дата по")).toBeInTheDocument();
    expect(document.getElementById("date-from")?.className).toContain(
      "cursor-default",
    );
    expect(document.getElementById("date-to")?.className).toContain(
      "cursor-default",
    );
    expect(document.getElementById("date-from")?.className).toContain(
      "calendar-only-input",
    );
    expect(document.getElementById("date-to")?.className).toContain(
      "calendar-only-input",
    );
    expect(screen.getByTestId("date-display-date-from")).not.toBeEmptyDOMElement();
    expect(screen.getByTestId("date-display-date-to")).not.toBeEmptyDOMElement();

    const header = screen.getByRole("banner");
    expect(header.className).toContain("fixed");
    expect(header.className).toContain("top-0");

    await waitFor(() => {
      expect(screen.getByRole("main")).toHaveStyle({
        paddingTop: `${HEADER_HEIGHT}px`,
      });
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(EXPECTED_API_PATHS.length);
    });

    expect(fetchMock.mock.calls.map(([input]) => input)).toEqual(
      expect.arrayContaining([...EXPECTED_API_PATHS]),
    );

    const headings = await screen.findAllByRole("heading", { level: 2 });
    expect(headings.map((heading) => heading.textContent)).toEqual([
      "Поголовье",
      "Надой",
      "Реализация молока",
      "Репродукция стада",
      "Падеж / Реализация КРС",
      "Здоровье стада",
      "Трансфер",
    ]);
    expect(document.querySelector("p.text-xs.text-slate-500")).not.toBeInTheDocument();
    expect(document.querySelector(".border-dashed.border-emerald-900\\/15")).not.toBeInTheDocument();
  });

  it("shows an empty state message for Мегаферма", async () => {
    renderApp();
    const user = userEvent.setup();

    await selectFarm(user, "Мегаферма");

    await waitFor(() => {
      expect(screen.getAllByText(/Нет данных для МТК Мегаферма/i)).toHaveLength(6);
    });
  });

  it("renders milk-yield rows aggregated from milking, additional milking and cows endpoints", async () => {
    renderApp();
    const user = userEvent.setup();

    await setDateRange(user, "2026-04-13", "2026-04-14");

    expect(await screen.findByText("Валовой надой суточный")).toBeInTheDocument();
    expect(screen.getByText("Изменение по сравнению с пред.днем")).toBeInTheDocument();
    expect(screen.getByText("надой на ДМБ1")).toBeInTheDocument();
    expect(screen.getByText("Всего коров на ДМБ3")).toBeInTheDocument();
    expect(screen.getByText("СРЕДНИЕ ДНИ В ЛАКТАЦИИ")).toBeInTheDocument();
    expect(screen.getByText("Надой на 1 д.к.")).toBeInTheDocument();
    expect(screen.getByText("Надой на 1 ф.к.")).toBeInTheDocument();
    expect(screen.getByText("Телята на выпойке")).toBeInTheDocument();
    expect(screen.getByText("600")).toBeInTheDocument();
    expect(screen.getByText("510")).toBeInTheDocument();
    expect(screen.getByText("-90")).toBeInTheDocument();
    expect(screen.getByText("35.29")).toBeInTheDocument();
    expect(screen.getByText("175")).toBeInTheDocument();
    expect(screen.getByText("176")).toBeInTheDocument();
    expect(screen.getByText("1480")).toBeInTheDocument();
    expect(screen.getByText("1496")).toBeInTheDocument();
  });

  it("renders milk sales rows from the sales endpoint for the selected range", async () => {
    renderApp();
    const user = userEvent.setup();

    await setDateRange(user, "2026-03-15", "2026-03-16");

    expect(await screen.findByText("Реализовано всего")).toBeInTheDocument();
    expect(screen.getByText("Молоко 1 сорта")).toBeInTheDocument();
    expect(screen.getByText("Молоко высшего сорта")).toBeInTheDocument();
    expect(screen.getByText("155139")).toBeInTheDocument();
    expect(screen.getByText("295273")).toBeInTheDocument();
    expect(screen.getByText("146778")).toBeInTheDocument();
    expect(screen.getByText("292020")).toBeInTheDocument();
    expect(screen.getAllByText("жир").length).toBeGreaterThan(0);
    expect(screen.getAllByText("белок").length).toBeGreaterThan(0);
  });

  it("exports loaded dashboard tables to an Excel workbook", async () => {
    renderApp();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(EXPECTED_API_PATHS.length);
    });

    fireEvent.click(await screen.findByRole("button", { name: "Экспорт" }));

    await waitFor(() => {
      expect(downloadReportTablesWorkbook).toHaveBeenCalledTimes(1);
    });

    const exportCall = vi.mocked(downloadReportTablesWorkbook).mock.calls[0]?.[0];

    expect(exportCall?.context).toMatchObject({
      farm: DEFAULT_FILTERS.farm,
      dateFrom: DEFAULT_FILTERS.dateFrom,
      dateTo: DEFAULT_FILTERS.dateTo,
    });
    expect(exportCall?.sheets.map((sheet) => sheet.sheetName)).toEqual([
      "Поголовье",
      "Реализация молока",
      "Репродукция стада",
      "Падеж / Реализация КРС",
      "Здоровье стада",
    ]);
  });

  it("renders health table rows from the health endpoint for the selected range", async () => {
    renderApp();
    const user = userEvent.setup();

    await setDateRange(user, "2026-04-13", "2026-04-14");

    expect(await screen.findByText("Всего коров в лечебнице")).toBeInTheDocument();
    expect(screen.getByText("Количество хромых коров")).toBeInTheDocument();
    expect(screen.getByText("Здоровые, ждущие вывода антибиотиков")).toBeInTheDocument();
    expect(screen.getByText("121")).toBeInTheDocument();
    expect(screen.getByText("143")).toBeInTheDocument();
    expect(screen.getByText("Метрит")).toBeInTheDocument();
  });

  it("renders culling table rows from the culling endpoint for the selected range", async () => {
    renderApp();
    const user = userEvent.setup();

    await setDateRange(user, "2026-04-13", "2026-04-13");

    expect(await screen.findByText("коровы внеплановая выбраковка")).toBeInTheDocument();
    expect(screen.getByText("Падеж")).toBeInTheDocument();
    expect(screen.getByText("Реализация КРС")).toBeInTheDocument();
    expect(screen.getByText("бычки (до 12мес)")).toBeInTheDocument();
    expect(screen.getByText("48")).toBeInTheDocument();
    expect(screen.getByText("29")).toBeInTheDocument();
  });

  it("renders reproduction table rows from the reproduction endpoint for the selected range", async () => {
    renderApp();
    const user = userEvent.setup();

    await selectFarm(user, "Наровчат");
    await setDateRange(user, "2026-04-13", "2026-04-14");

    expect(await screen.findByText("Pregnancy rate Коровы")).toBeInTheDocument();
    expect(screen.getByText("Pregnancy rate Молодняк")).toBeInTheDocument();
    expect(screen.getByText("Осеменение")).toBeInTheDocument();
    expect(screen.getByText("Приплод")).toBeInTheDocument();
    expect(screen.getByText("Мертворожденные")).toBeInTheDocument();
    expect(screen.getByText("Приплод от нетелей")).toBeInTheDocument();
    expect(screen.getByText("Аборт")).toBeInTheDocument();
    expect(screen.getByText("33")).toBeInTheDocument();
    expect(screen.getByText("48")).toBeInTheDocument();
    expect(screen.getByText("22")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();
  });

  it("reveals the combined herd composition and total trend chart when its graph button is pressed", async () => {
    renderApp();
    const user = userEvent.setup();

    await setDateRange(user, "2026-04-11", "2026-04-11");

    const graphButtons = await screen.findAllByRole("button", { name: /График/i });
    const herdChartButton = graphButtons[0];

    if (!herdChartButton) {
      throw new Error("Expected herd chart button to be rendered");
    }

    await user.click(herdChartButton);
    expect(
      await screen.findByText(
        "Комбинированный график структуры стада и общего поголовья: 2026-04-11",
      ),
    ).toBeInTheDocument();

    expect(
      await screen.findByText("100%-ная структура стада по датам: 2026-04-11"),
    ).toBeInTheDocument();
  });

  it("reveals culling, reproduction and health charts when their graph buttons are pressed", async () => {
    renderApp();
    const user = userEvent.setup();

    await setDateRange(user, "2026-04-13", "2026-04-14");

    const graphButtons = await screen.findAllByRole("button", { name: /График/i });
    expect(graphButtons).toHaveLength(4);

    const reproductionChartButton = graphButtons[1];
    const cullingChartButton = graphButtons[2];
    const healthChartButton = graphButtons[3];

    if (!cullingChartButton || !reproductionChartButton || !healthChartButton) {
      throw new Error("Expected culling, reproduction and health chart buttons to be rendered");
    }

    await user.click(cullingChartButton);
    await user.click(reproductionChartButton);
    await user.click(healthChartButton);

    expect(
      await screen.findByText("График Падежа / Реализации КРС за период: 2026-04-13, 2026-04-14"),
    ).toBeInTheDocument();
    expect(screen.getByText("График Репродукции стада за период: 2026-04-13, 2026-04-14")).toBeInTheDocument();
    expect(screen.getByText("График Здоровья стада за период: 2026-04-13, 2026-04-14")).toBeInTheDocument();
  });

  it("prevents manual typing and paste in date inputs", async () => {
    renderApp();
    const user = userEvent.setup();

    await openPeriodPicker(user);

    const dateFromInput = document.getElementById("date-from");
    const dateToInput = document.getElementById("date-to");

    if (!(dateFromInput instanceof HTMLInputElement) || !(dateToInput instanceof HTMLInputElement)) {
      throw new Error("Date inputs were not rendered");
    }

    expect(dateFromInput).toHaveAttribute("inputmode", "none");
    expect(dateToInput).toHaveAttribute("inputmode", "none");
    expect(fireEvent.keyDown(dateFromInput, { key: "1" })).toBe(false);
    expect(fireEvent.keyDown(dateToInput, { key: "Backspace" })).toBe(false);
    expect(fireEvent.keyDown(dateFromInput, { key: "Tab" })).toBe(true);
    expect(fireEvent.paste(dateFromInput)).toBe(false);
    expect(fireEvent.drop(dateToInput)).toBe(false);
  });

  it("does not open the native calendar on date input mouse down", async () => {
    renderApp();
    const user = userEvent.setup();

    await openPeriodPicker(user);

    const dateFromInput = document.getElementById("date-from");

    if (!(dateFromInput instanceof HTMLInputElement)) {
      throw new Error("Date input was not rendered");
    }

    const showPicker = vi.fn();
    dateFromInput.showPicker = showPicker;

    expect(fireEvent.mouseDown(dateFromInput)).toBe(false);
    expect(showPicker).not.toHaveBeenCalled();
  });
});
