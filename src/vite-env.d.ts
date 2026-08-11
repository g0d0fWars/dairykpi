/// <reference types="vite/client" />

declare module "tabulator-tables" {
  export class Tabulator {
    static registerModule(modules: readonly unknown[]): void;
    constructor(element: HTMLElement, options?: unknown);
    clearFilter(includeHeaderFilters?: boolean): void;
    destroy(): void;
    on(event: string, callback: (...args: unknown[]) => void): void;
    setColumns(columns: unknown): void;
    setData(data: unknown): void;
    setFilter(field: string, type: string, value: string): void;
  }

  export const FilterModule: unknown;
  export const FormatModule: unknown;
  export const FrozenColumnsModule: unknown;
  export const MoveRowsModule: unknown;
  export const ResizeColumnsModule: unknown;
  export const SortModule: unknown;
}

declare module "tabulator-tables/src/js/core/Tabulator.js" {
  import type { Tabulator } from "tabulator-tables";

  const TabulatorCore: typeof Tabulator;
  export default TabulatorCore;
}

declare module "tabulator-tables/src/js/modules/Filter/Filter.js" {
  const FilterModule: unknown;
  export default FilterModule;
}

declare module "tabulator-tables/src/js/modules/Format/Format.js" {
  const FormatModule: unknown;
  export default FormatModule;
}

declare module "tabulator-tables/src/js/modules/FrozenColumns/FrozenColumns.js" {
  const FrozenColumnsModule: unknown;
  export default FrozenColumnsModule;
}

declare module "tabulator-tables/src/js/modules/MoveRows/MoveRows.js" {
  const MoveRowsModule: unknown;
  export default MoveRowsModule;
}

declare module "tabulator-tables/src/js/modules/ResizeColumns/ResizeColumns.js" {
  const ResizeColumnsModule: unknown;
  export default ResizeColumnsModule;
}

declare module "tabulator-tables/src/js/modules/Sort/Sort.js" {
  const SortModule: unknown;
  export default SortModule;
}

declare module "tabulator-tables/src/js/modules/Edit/Edit.js" {
  const EditModule: unknown;
  export default EditModule;
}
