// Persist table state without remembering resized column widths.
export const DASHBOARD_TABLE_PERSISTENCE = {
  sort: true,
  filter: true,
  columns: ["visible"],
} as const;
