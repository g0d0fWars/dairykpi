export type FarmName =
  | "Аршиновка"
  | "Сердобск"
  | "Наровчат"
  | "Мегаферма";

export type DashboardFilters = {
  farm: FarmName;
  dateFrom: string;
  dateTo: string;
};
